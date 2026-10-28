// POST /api/enquiry: the Admissions Enquiry pop-up saves here.
// Vercel serverless function (Node.js). The logic lives in server/enquiry.js.
import { handleEnquiry } from '../server/enquiry.js'

export default function handler(req, res) {
  return handleEnquiry(req, res)
}
