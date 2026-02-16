import crypto from 'crypto';

/**
 * Fawry Payment Gateway Integration
 * Supports: Vodafone Cash, Credit/Debit Cards
 */

const FAWRY_API_URL = process.env.NODE_ENV === 'production'
  ? 'https://www.fawry.com/api/v2'
  : 'https://atg.fawry.com/api/v2';

const FAWRY_MERCHANT_CODE = process.env.FAWRY_MERCHANT_CODE || '';
const FAWRY_MERCHANT_KEY = process.env.FAWRY_MERCHANT_KEY || '';

interface FawryChargeRequest {
  merchantCode: string;
  merchantRefNum: string;
  customerProfileId: string;
  amount: number;
  currencyCode: string;
  description: string;
  chargeItems: Array<{
    itemId: string;
    description: string;
    price: number;
    quantity: number;
  }>;
  paymentMethod: 'VODAFONE_CASH' | 'CARD' | 'WALLET';
  customerEmail: string;
  customerMobile: string;
  returnUrl: string;
}

interface FawryChargeResponse {
  type: string;
  reference: string;
  authNumber: string;
  merchantRefNumber: string;
  orderAmount: number;
  orderStatus: string;
  paymentMethod: string;
  messageCode: string;
  message: string;
}

/**
 * Generate signature for Fawry requests
 */
function generateSignature(merchantRefNum: string, amount: number): string {
  const signatureString = `${merchantRefNum}${FAWRY_MERCHANT_KEY}${amount}`;
  return crypto.createHash('sha256').update(signatureString).digest('hex');
}

/**
 * Create a charge request with Fawry
 */
export async function createFawryCharge(
  userId: number,
  amount: number,
  description: string,
  paymentMethod: 'VODAFONE_CASH' | 'CARD' = 'VODAFONE_CASH',
  email: string,
  phone: string,
  returnUrl: string
): Promise<FawryChargeResponse> {
  const merchantRefNum = `ORDER-${userId}-${Date.now()}`;
  const signature = generateSignature(merchantRefNum, amount);

  const chargeRequest: FawryChargeRequest = {
    merchantCode: FAWRY_MERCHANT_CODE,
    merchantRefNum,
    customerProfileId: userId.toString(),
    amount,
    currencyCode: 'EGP',
    description,
    chargeItems: [
      {
        itemId: 'SUBSCRIPTION',
        description: 'Pro Joker Premium Subscription',
        price: amount,
        quantity: 1,
      },
    ],
    paymentMethod,
    customerEmail: email,
    customerMobile: phone,
    returnUrl,
  };

  try {
    const response = await fetch(`${FAWRY_API_URL}/charge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...chargeRequest,
        signature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Fawry API error: ${response.statusText}`);
    }

    const data = await response.json() as FawryChargeResponse;
    return data;
  } catch (error) {
    console.error('[Fawry] Charge creation failed:', error);
    throw error;
  }
}

/**
 * Verify payment status with Fawry
 */
export async function verifyFawryPayment(
  merchantRefNum: string
): Promise<FawryChargeResponse> {
  const signature = generateSignature(merchantRefNum, 0);

  try {
    const response = await fetch(
      `${FAWRY_API_URL}/charge/status?merchantCode=${FAWRY_MERCHANT_CODE}&merchantRefNumber=${merchantRefNum}&signature=${signature}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Fawry API error: ${response.statusText}`);
    }

    const data = await response.json() as FawryChargeResponse;
    return data;
  } catch (error) {
    console.error('[Fawry] Payment verification failed:', error);
    throw error;
  }
}

/**
 * Refund a payment
 */
export async function refundFawryPayment(
  merchantRefNum: string,
  amount: number,
  refundReason: string
): Promise<FawryChargeResponse> {
  const signature = generateSignature(merchantRefNum, amount);

  try {
    const response = await fetch(`${FAWRY_API_URL}/refund`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        merchantCode: FAWRY_MERCHANT_CODE,
        merchantRefNumber: merchantRefNum,
        refundAmount: amount,
        reason: refundReason,
        signature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Fawry API error: ${response.statusText}`);
    }

    const data = await response.json() as FawryChargeResponse;
    return data;
  } catch (error) {
    console.error('[Fawry] Refund failed:', error);
    throw error;
  }
}
