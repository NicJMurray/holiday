CREATE TABLE `atlas_limits` (
	`key` text PRIMARY KEY NOT NULL,
	`attempts` integer NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `atlas_limit_expiry` ON `atlas_limits` (`expires`);--> statement-breakpoint
CREATE TABLE `atlas_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`history` text DEFAULT '[]' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `atlas_profiles_username_unique` ON `atlas_profiles` (`username`);--> statement-breakpoint
CREATE TABLE `atlas_sessions` (
	`digest` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`expires` integer NOT NULL,
	FOREIGN KEY (`owner`) REFERENCES `atlas_profiles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `atlas_owner` ON `atlas_sessions` (`owner`);--> statement-breakpoint
CREATE INDEX `atlas_expiry` ON `atlas_sessions` (`expires`);