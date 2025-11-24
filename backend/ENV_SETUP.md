# Environment Variables Setup

Create a `.env` file in the `backend` directory with the following variables:

```env
PORT=5000
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/splitmate-ai
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-3.5-turbo
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
NODE_ENV=development
```

**Note:** `OPENAI_MODEL` is optional. Defaults to `gpt-3.5-turbo` if not set. You can use:
- `gpt-3.5-turbo` (cheapest, most accessible)
- `gpt-4o-mini` (good balance)
- `gpt-4o` (best quality, requires access)
- `gpt-4` (legacy, may not be available)

## How to Get Each Value

1. **MONGODB_URI**: Get from MongoDB Atlas dashboard after creating a cluster
2. **JWT_SECRET**: Generate a random string (e.g., use `openssl rand -base64 32`)
3. **OPENAI_API_KEY**: Get from https://platform.openai.com/api-keys
4. **CLOUDINARY_***: Get from Cloudinary dashboard after signing up

Make sure to never commit the `.env` file to version control!

