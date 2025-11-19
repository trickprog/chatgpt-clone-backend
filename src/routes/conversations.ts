import express, { Request, Response } from "express";
import authMiddleware from "../middleware/auth";
import { supabaseAdmin } from "../config/supabase";
import { Conversation } from "../types";

const router = express.Router();

// Get all conversations for user
router.get(
  "/",
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { data: conversations, error } = await supabaseAdmin
        .from("conversations")
        .select("*")
        .eq("user_id", req.user!.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;

      res.json(conversations);
    } catch (error) {
      console.error("Get conversations error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// Create new conversation
router.post(
  "/",
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { title } = req.body;
      console.log(req);
      const { data: conversation, error } = await supabaseAdmin
        .from("conversations")
        .insert([
          {
            user_id: req.user!.id,
            title: title || "New Conversation",
          },
        ])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json(conversation);
    } catch (error) {
      console.error("Create conversation error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// Get single conversation
router.get(
  "/:id",
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { data: conversation, error } = await supabaseAdmin
        .from("conversations")
        .select("*")
        .eq("id", req.params.id)
        .eq("user_id", req.user!.id)
        .single();

      if (error || !conversation) {
        res.status(404).json({ error: "Conversation not found" });
        return;
      }

      res.json(conversation);
    } catch (error) {
      console.error("Get conversation error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// Update conversation
router.put(
  "/:id",
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { title } = req.body;

      const { data: conversation, error } = await supabaseAdmin
        .from("conversations")
        .update({ title })
        .eq("id", req.params.id)
        .eq("user_id", req.user!.id)
        .select()
        .single();

      if (error || !conversation) {
        res.status(404).json({ error: "Conversation not found" });
        return;
      }

      res.json(conversation);
    } catch (error) {
      console.error("Update conversation error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
);

// Delete conversation
router.delete(
  "/:id",
  authMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { error } = await supabaseAdmin
        .from("conversations")
        .delete()
        .eq("id", req.params.id)
        .eq("user_id", req.user!.id);

      if (error) throw error;

      res.json({ message: "Conversation deleted" });
    } catch (error) {
      console.error("Delete conversation error:", error);
      res.status(500).json({ error: "Server error" });
    }
  }
);

export default router;
