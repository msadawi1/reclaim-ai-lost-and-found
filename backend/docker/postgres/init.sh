#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" <<EOSQL
CREATE USER keycloak WITH PASSWORD '${KEYCLOAK_DB_PASSWORD}';
CREATE DATABASE keycloak OWNER keycloak;

CREATE USER reclaim WITH PASSWORD '${RECLAIM_DB_PASSWORD}';
CREATE DATABASE reclaim OWNER reclaim;

-- Revoke any connection authorities from other users
REVOKE CONNECT ON DATABASE keycloak FROM PUBLIC;
REVOKE CONNECT ON DATABASE reclaim FROM PUBLIC;

-- Enable the pgvector extension in reclaim's database
\connect reclaim
CREATE EXTENSION vector;
EOSQL