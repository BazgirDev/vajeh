CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"playerA" uuid NOT NULL,
	"playerB" uuid,
	"status" text DEFAULT 'waiting' NOT NULL,
	"turnUser" uuid,
	"turnExpiresAt" timestamp with time zone,
	"winnerId" uuid,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "different_players" CHECK ("matches"."playerA" <> "matches"."playerB")
);
--> statement-breakpoint
CREATE TABLE "purchases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"store" text NOT NULL,
	"receiptHash" text NOT NULL,
	"verifiedAt" timestamp with time zone,
	CONSTRAINT "purchases_receiptHash_unique" UNIQUE("receiptHash")
);
--> statement-breakpoint
CREATE TABLE "round_plays" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"roundId" uuid NOT NULL,
	"userId" uuid NOT NULL,
	"startedAt" timestamp with time zone DEFAULT now() NOT NULL,
	"finishedAt" timestamp with time zone,
	"guesses" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"hints" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"score" integer
);
--> statement-breakpoint
CREATE TABLE "rounds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"matchId" uuid NOT NULL,
	"number" integer NOT NULL,
	"chooserId" uuid NOT NULL,
	"wordId" uuid NOT NULL,
	CONSTRAINT "six_rounds" CHECK ("rounds"."number" between 1 and 6)
);
--> statement-breakpoint
CREATE TABLE "token_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"userId" uuid NOT NULL,
	"amount" integer NOT NULL,
	"reason" text NOT NULL,
	"idempotencyKey" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "token_ledger_idempotencyKey_unique" UNIQUE("idempotencyKey")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "wallets" (
	"userId" uuid PRIMARY KEY NOT NULL,
	"balance" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "nonnegative_balance" CHECK ("wallets"."balance">=0)
);
--> statement-breakpoint
CREATE TABLE "words" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"text" text NOT NULL,
	"normalized" text NOT NULL,
	"length" integer NOT NULL,
	"definition" text NOT NULL,
	"category" text NOT NULL,
	"isAnswer" boolean DEFAULT false NOT NULL,
	"source" text NOT NULL,
	"license" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_playerA_users_id_fk" FOREIGN KEY ("playerA") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_playerB_users_id_fk" FOREIGN KEY ("playerB") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_turnUser_users_id_fk" FOREIGN KEY ("turnUser") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "matches" ADD CONSTRAINT "matches_winnerId_users_id_fk" FOREIGN KEY ("winnerId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round_plays" ADD CONSTRAINT "round_plays_roundId_rounds_id_fk" FOREIGN KEY ("roundId") REFERENCES "public"."rounds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round_plays" ADD CONSTRAINT "round_plays_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rounds" ADD CONSTRAINT "rounds_matchId_matches_id_fk" FOREIGN KEY ("matchId") REFERENCES "public"."matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rounds" ADD CONSTRAINT "rounds_chooserId_users_id_fk" FOREIGN KEY ("chooserId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rounds" ADD CONSTRAINT "rounds_wordId_words_id_fk" FOREIGN KEY ("wordId") REFERENCES "public"."words"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "token_ledger" ADD CONSTRAINT "token_ledger_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "matches_player_a" ON "matches" USING btree ("playerA","status");--> statement-breakpoint
CREATE INDEX "matches_player_b" ON "matches" USING btree ("playerB","status");--> statement-breakpoint
CREATE INDEX "matches_expiry" ON "matches" USING btree ("status","turnExpiresAt");--> statement-breakpoint
CREATE UNIQUE INDEX "round_player" ON "round_plays" USING btree ("roundId","userId");--> statement-breakpoint
CREATE UNIQUE INDEX "match_round" ON "rounds" USING btree ("matchId","number");--> statement-breakpoint
CREATE UNIQUE INDEX "words_normalized_unique" ON "words" USING btree ("normalized");--> statement-breakpoint
CREATE INDEX "words_selection" ON "words" USING btree ("category","length","isAnswer");