"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Log = Log;
const axios_1 = __importDefault(require("axios"));
const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";
const BEARER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwiZXhwIjoxNzgwNDc3MzE5LCJpYXQiOjE3ODA0NzY0MTksImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwNmU1NjRkNC1hYjgxLTRjN2YtOGYwZi1kYjcxZTY4NGI3NWUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJ2aWthc2gga3VtYXIiLCJzdWIiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkifSwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwibmFtZSI6InZpa2FzaCBrdW1hciIsInJvbGxObyI6IjI0MjAzNjciLCJhY2Nlc3NDb2RlIjoibnd3c0t4IiwiY2xpZW50SUQiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkiLCJjbGllbnRTZWNyZXQiOiJ5dWtmYlpURkZqVVBQaFdzIn0.S31LORuua35rdkbgwvI31BGHfg9Msv5YNMFfj0w9ljg";
async function Log(stack, level, pkg, message) {
    try {
        await axios_1.default.post(LOG_API_URL, {
            stack,
            level,
            package: pkg,
            message,
        }, {
            headers: {
                Authorization: `Bearer ${BEARER_TOKEN}`,
                "Content-Type": "application/json",
            },
        });
    }
    catch (_err) {
        // Silent fail — never use console.log
    }
}
