CREATE TABLE `email_draft` (
	`id` text PRIMARY KEY NOT NULL,
	`founder_id` text NOT NULL,
	`subject` text NOT NULL,
	`body` text NOT NULL,
	`model_mode` text NOT NULL,
	`evidence_json` text DEFAULT '[]' NOT NULL,
	`archived` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`founder_id`) REFERENCES `founder`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `draft_founder_idx` ON `email_draft` (`founder_id`);--> statement-breakpoint
CREATE INDEX `draft_archived_updated_idx` ON `email_draft` (`archived`,`updated_at`);--> statement-breakpoint
CREATE TABLE `founder_email` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`founder_id` text NOT NULL,
	`email` text,
	`status` text DEFAULT 'not_found' NOT NULL,
	`source_url` text,
	`discovery_method` text DEFAULT 'No direct public email found; no address guessed.' NOT NULL,
	`syntax_valid` integer,
	`domain_valid` integer,
	`mx_valid` integer,
	`mailbox_verified` integer DEFAULT false NOT NULL,
	`catch_all` integer,
	`last_checked_at` text,
	FOREIGN KEY (`founder_id`) REFERENCES `founder`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `founder_email_founder_uq` ON `founder_email` (`founder_id`);--> statement-breakpoint
CREATE INDEX `founder_email_status_idx` ON `founder_email` (`status`);--> statement-breakpoint
CREATE TABLE `founder` (
	`id` text PRIMARY KEY NOT NULL,
	`startup_id` text NOT NULL,
	`full_name` text NOT NULL,
	`position` text NOT NULL,
	`background` text DEFAULT '' NOT NULL,
	`expertise_tags_json` text DEFAULT '[]' NOT NULL,
	`education` text,
	`prior_company` text,
	`linkedin_url` text,
	`researched_at` text NOT NULL,
	FOREIGN KEY (`startup_id`) REFERENCES `startup`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `founder_startup_idx` ON `founder` (`startup_id`);--> statement-breakpoint
CREATE INDEX `founder_name_idx` ON `founder` (`full_name`);--> statement-breakpoint
CREATE TABLE `outreach_event` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`draft_id` text,
	`founder_id` text NOT NULL,
	`event_type` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`draft_id`) REFERENCES `email_draft`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`founder_id`) REFERENCES `founder`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `outreach_founder_idx` ON `outreach_event` (`founder_id`);--> statement-breakpoint
CREATE INDEX `outreach_date_idx` ON `outreach_event` (`created_at`);--> statement-breakpoint
CREATE TABLE `source_evidence` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`startup_id` text,
	`founder_id` text,
	`url` text NOT NULL,
	`label` text NOT NULL,
	`fact_scope` text NOT NULL,
	`retrieved_at` text NOT NULL,
	FOREIGN KEY (`startup_id`) REFERENCES `startup`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`founder_id`) REFERENCES `founder`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `evidence_startup_idx` ON `source_evidence` (`startup_id`);--> statement-breakpoint
CREATE INDEX `evidence_founder_idx` ON `source_evidence` (`founder_id`);--> statement-breakpoint
CREATE TABLE `startup` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text NOT NULL,
	`website` text NOT NULL,
	`industry` text NOT NULL,
	`stage` text,
	`headquarters` text,
	`india_presence` integer DEFAULT true NOT NULL,
	`product_description` text NOT NULL,
	`product_tags_json` text DEFAULT '[]' NOT NULL,
	`technology_info` text,
	`researched_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `startup_industry_idx` ON `startup` (`industry`);--> statement-breakpoint
CREATE INDEX `startup_stage_idx` ON `startup` (`stage`);--> statement-breakpoint
CREATE INDEX `startup_headquarters_idx` ON `startup` (`headquarters`);--> statement-breakpoint
CREATE TABLE `user_education` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`institution` text DEFAULT '' NOT NULL,
	`degree` text DEFAULT '' NOT NULL,
	`graduation_year` integer,
	FOREIGN KEY (`profile_id`) REFERENCES `user_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_education_profile_idx` ON `user_education` (`profile_id`);--> statement-breakpoint
CREATE TABLE `user_experience` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`company` text DEFAULT '' NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `user_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_experience_profile_idx` ON `user_experience` (`profile_id`);--> statement-breakpoint
CREATE TABLE `user_profile` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`full_name` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`location` text DEFAULT '' NOT NULL,
	`remote_preference` text DEFAULT 'Any' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`preferred_roles_json` text DEFAULT '[]' NOT NULL,
	`preferred_industries_json` text DEFAULT '[]' NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `user_project` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`url` text,
	FOREIGN KEY (`profile_id`) REFERENCES `user_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_project_profile_idx` ON `user_project` (`profile_id`);--> statement-breakpoint
CREATE TABLE `user_skill` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`label` text NOT NULL,
	`kind` text DEFAULT 'technical' NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `user_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_skill_profile_label_uq` ON `user_skill` (`profile_id`,`label`);