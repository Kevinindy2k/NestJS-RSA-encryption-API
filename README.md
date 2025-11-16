
## Setup

**Requirements:**
- Node.js v18+
- npm

**Install:**
```bash
git clone https://github.com/Kevinindy2k/NestJS-RSA-encryption-API.git
cd NestJS-RSA-encryption-API
npm install
```

**Run:**
```bash
npm run start:dev
```

Server runs on `http://localhost:3000`

Check out the API docs at `http://localhost:3000/api-docs`

## API Endpoints

### POST /get-encrypt-data

Encrypts your data.

**Request:**
```json
{
  "payload": "your secret text here (max 2000 chars)"
}
```

**Response:**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "data1": "encrypted key",
    "data2": "encrypted payload"
  }
}
```

Save both `data1` and `data2` - you'll need them to decrypt later.

### POST /get-decrypt-data

Decrypts your data back to original text.

**Request:**
```json
{
  "data1": "encrypted key from above",
  "data2": "encrypted payload from above"
}
```

**Response:**
```json
{
  "successful": true,
  "error_code": null,
  "data": {
    "payload": "your original text"
  }
}
```

## Quick Example

```bash
# Encrypt something
curl -X POST http://localhost:3000/get-encrypt-data \
  -H "Content-Type: application/json" \
  -d '{"payload": "my secret text"}'

# Returns data1 and data2 - save these!

# Decrypt it back
curl -X POST http://localhost:3000/get-decrypt-data \
  -H "Content-Type: application/json" \
  -d '{"data1": "...", "data2": "..."}'
```

## Testing

```bash
npm test
```

## How it works

1. You send text to `/get-encrypt-data`
2. API generates a random AES key
3. Encrypts your text with that AES key → this becomes `data2`
4. Encrypts the AES key itself with RSA private key → this becomes `data1`
5. You get back both encrypted pieces

To decrypt:
1. Send `data1` and `data2` to `/get-decrypt-data`
2. API decrypts `data1` with RSA public key → gets the AES key back
3. Uses that AES key to decrypt `data2` → gets your original text

## Project Structure

```
src/
├── dto/                     # Request/response validation
├── encryption/
│   ├── encryption.controller.ts  # API routes
│   ├── encryption.service.ts     # Encryption logic
│   └── *.spec.ts            # Tests
├── app.module.ts
└── main.ts
```