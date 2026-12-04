#!/usr/bin/env node
import { main } from '../src/check.mjs'

process.exitCode = main(process.argv.slice(2))
