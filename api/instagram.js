// GET /api/instagram: the latest posts for the homepage Instagram section.
// Vercel serverless function (Node.js). The logic lives in server/instagram.js.
import { handleInstagram } from '../server/instagram.js'

export default function handler(req, res) {
  return handleInstagram(req, res)
}
