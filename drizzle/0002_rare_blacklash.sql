CREATE TABLE `invoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`subscriptionId` int NOT NULL,
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL DEFAULT 'EGP',
	`status` enum('pending','paid','failed','canceled') NOT NULL DEFAULT 'pending',
	`fawryOrderId` varchar(255),
	`invoiceNumber` varchar(100) NOT NULL,
	`dueDate` timestamp,
	`paidDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`),
	CONSTRAINT `invoices_invoiceNumber_unique` UNIQUE(`invoiceNumber`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('active','canceled','expired','trial') NOT NULL DEFAULT 'trial',
	`planType` varchar(50) NOT NULL DEFAULT 'premium',
	`price` int NOT NULL DEFAULT 1000,
	`trialStartDate` timestamp NOT NULL DEFAULT (now()),
	`trialEndDate` timestamp NOT NULL,
	`subscriptionStartDate` timestamp,
	`subscriptionEndDate` timestamp,
	`fawryOrderId` varchar(255),
	`fawryReferenceNumber` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscriptions_userId_unique` UNIQUE(`userId`)
);
