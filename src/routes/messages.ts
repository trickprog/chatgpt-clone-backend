import express, { Request, Response } from 'express';
import authMiddleware from '../middleware/auth';
import { supabaseAdmin } from '../config/supabase';
import { Message } from '../types';
import llmService from '../services/llmService';
import { generateConversationTitle } from '../utils/titleGenerator';

const router = express.Router();

// Get all messages for a conversation
router.get('/:conversationId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { conversationId } = req.params;

    // Verify conversation belongs to user
    const { data: conversation } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .eq('user_id', req.user!.id)
      .single();

    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    // Get messages
    const { data: messages, error } = await supabaseAdmin
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new message and get AI response
router.post('/:conversationId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { conversationId } = req.params;
    const { content, role } = req.body;

    // Validate input
    if (!content || content.trim() === '') {
      res.status(400).json({ error: 'Message content is required' });
      return;
    }

    // Verify conversation belongs to user
    const { data: conversation } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .eq('user_id', req.user!.id)
      .single();

    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    // Create user message
    const { data: userMessage, error: userMessageError } = await supabaseAdmin
      .from('messages')
      .insert([
        {
          conversation_id: conversationId,
          content,
          role: role || 'user',
        },
      ])
      .select()
      .single();

    if (userMessageError) throw userMessageError;

    // Check if this is the first message in the conversation
    const { data: messageCount } = await supabaseAdmin
      .from('messages')
      .select('id', { count: 'exact', head: true })
      .eq('conversation_id', conversationId);

    // If this is the first user message and conversation has default title, update it
    if ((role === 'user' || !role) && messageCount && (messageCount as any).count === 1) {
      if (conversation.title === 'New Conversation' || !conversation.title) {
        const newTitle = generateConversationTitle(content);
        
        // Update conversation title
        const { error: titleUpdateError } = await supabaseAdmin
          .from('conversations')
          .update({ 
            title: newTitle,
            updated_at: new Date().toISOString() 
          })
          .eq('id', conversationId);

        if (titleUpdateError) {
          console.error('Error updating conversation title:', titleUpdateError);
        } else {
          console.log(`[Messages API] Updated conversation title to: "${newTitle}"`);
        }
      }
    }

    // If this is a user message, generate AI response
    if (role === 'user' || !role) {
      // Get conversation history for context
      const { data: messageHistory } = await supabaseAdmin
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true })
        .limit(10); // Last 10 messages for context

      // Prepare messages for LLM
      const llmMessages = messageHistory?.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      })) || [];

      // Generate AI response asynchronously (non-blocking)
      // This runs in the background and doesn't block the response to the client
      (async () => {
        try {
          console.log(`[Messages API] Generating AI response for conversation ${conversationId}`);
          
          // Call simulated LLM service
          const aiResponse = await llmService.generateResponse(llmMessages);

          // Save AI response to database
          const { data: assistantMessage, error: assistantError } = await supabaseAdmin
            .from('messages')
            .insert([
              {
                conversation_id: conversationId,
                content: aiResponse.content,
                role: 'assistant',
              },
            ])
            .select()
            .single();

          if (assistantError) {
            console.error('Error saving AI response:', assistantError);
            return;
          }

          console.log(`[Messages API] AI response saved successfully for conversation ${conversationId}`);

          // Update conversation's updated_at
          await supabaseAdmin
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', conversationId);

        } catch (error) {
          console.error('Error generating AI response:', error);
          // Optionally: save an error message to the database
          await supabaseAdmin
            .from('messages')
            .insert([
              {
                conversation_id: conversationId,
                content: 'I apologize, but I encountered an error processing your request. Please try again.',
                role: 'assistant',
              },
            ]);
        }
      })();
    }

    // Update conversation's updated_at
    await supabaseAdmin
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    // Return user message immediately (AI response will come later)
    res.status(201).json({
      message: userMessage,
      status: 'processing',
      info: 'AI response is being generated and will be available shortly'
    });

  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete message
router.delete('/:conversationId/:messageId', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const { conversationId, messageId } = req.params;

    // Verify conversation belongs to user
    const { data: conversation } = await supabaseAdmin
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .eq('user_id', req.user!.id)
      .single();

    if (!conversation) {
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    // Delete message
    const { error } = await supabaseAdmin
      .from('messages')
      .delete()
      .eq('id', messageId)
      .eq('conversation_id', conversationId);

    if (error) throw error;

    res.json({ message: 'Message deleted' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Health check endpoint for LLM service
router.get('/health/llm', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  try {
    const isHealthy = await llmService.healthCheck();
    res.json({ 
      status: isHealthy ? 'healthy' : 'unhealthy',
      service: 'simulated-llm',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('LLM health check error:', error);
    res.status(503).json({ 
      status: 'unhealthy',
      error: 'Service unavailable' 
    });
  }
});

export default router;
