import type { FastifyReply, FastifyRequest } from "fastify";
import { fetchTracking } from "../services/aljouf.service.js";

type Req = FastifyRequest<{ Params: { id: string } }>;

export const fail = (reply: FastifyReply, code: number, message: string) =>
  reply.code(code).send({ success: false, status: code, error: { code, message } });

// Shared logic for both endpoints, same cases as the old Java getComment.
async function lookup(req: Req, reply: FastifyReply, full: boolean) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return fail(reply, 400, "Invalid order ID.");

  const tracking = await fetchTracking(id);

  // Case 3: order does not exist
  if (!tracking.success) return fail(reply, 404, `Order with ID ${id} not found.`);

  const AWB = tracking.shipment?.awb;
  const TrackingUrl = tracking.shipment?.tracking_url;
  const comment = tracking.current_status?.title;

  // Case 2: no AWB or tracking URL yet (HTTP 200 with status -1, like the old endpoint)
  if (!AWB || !TrackingUrl || !comment) {
    return {
      success: false,
      status: -1,
      error: { code: 404, message: "AWB or Tracking URL not available for the order." }
    };
  }

  // Case 1: order has AWB, tracking URL and status
  const data = full ? { ...tracking, comment, AWB, TrackingUrl } : { comment, AWB, TrackingUrl };
  return { success: true, status: 200, data };
}

// GET /myresource/getOrder/:id — full tracking data + comment, AWB, TrackingUrl
export const getOrder = (req: Req, reply: FastifyReply) => lookup(req, reply, true);

// GET /myresource/comment/:id — only comment, AWB, TrackingUrl (old Java contract)
export const getComment = (req: Req, reply: FastifyReply) => lookup(req, reply, false);
