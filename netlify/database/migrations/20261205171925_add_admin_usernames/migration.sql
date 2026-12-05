CREATE TABLE "admin_usernames" (
	"identity_id" text PRIMARY KEY,
	"email" text NOT NULL,
	"username" text NOT NULL UNIQUE
);
