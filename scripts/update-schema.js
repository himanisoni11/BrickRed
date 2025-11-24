#!/usr/bin/env node

/**
 * Script to update Prisma schema for multi-schema support
 * This script adds @@schema annotations to all models based on their category
 */

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '../packages/database/prisma/schema.prisma');
const schemaContent = fs.readFileSync(schemaPath, 'utf-8');

// Update generator and datasource
const updatedHeader = `generator client {
  provider        = "prisma-client-js"
  output          = "../src/generated/client"
  previewFeatures = ["multiSchema"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  schemas  = ["ppe_schema", "farm_schema", "shared_schema"]
}`;

// Replace the first 8 lines (generator and datasource)
const lines = schemaContent.split('\n');
const bodyStart = lines.findIndex(line => line.startsWith('model '));
const newContent = [
  updatedHeader,
  '',
  ...lines.slice(bodyStart)
].join('\n');

fs.writeFileSync(schemaPath, newContent, 'utf-8');
console.log('✅ Updated Prisma schema header with multi-schema support');
console.log('⚠️  Note: You still need to add @@schema() annotations to each model');
