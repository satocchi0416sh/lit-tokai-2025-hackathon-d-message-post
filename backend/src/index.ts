import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer, { StorageEngine } from 'multer';
import path from 'path';
import fs from 'fs';
import { db } from './db';
import { mentors, messages } from './db/schema';
import { eq } from 'drizzle-orm';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// アップロード用ディレクトリを作成
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer設定（音声ファイルアップロード用）
const storage: StorageEngine = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, uploadDir);
  },
  filename: (req: any, file: any, cb: any) => {
    const timestamp = Date.now();
    const originalName = file.originalname;
    const extension = path.extname(originalName);
    cb(null, `audio_${timestamp}${extension}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req: any, file: any, cb: any) => {
    // 音声ファイルのみ許可
    const allowedMimeTypes = ['audio/wav', 'audio/mpeg', 'audio/mp3', 'audio/ogg'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('音声ファイルのみアップロード可能です'));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB制限
  },
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// メンター関連API
app.get('/api/mentors', async (req, res) => {
  try {
    const allMentors = await db.select().from(mentors);
    res.json(allMentors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mentors' });
  }
});

app.post('/api/mentors', async (req, res) => {
  try {
    const { name, photo_url, course } = req.body;
    const newMentor = await db.insert(mentors).values({ 
      name, 
      photo_url, 
      course
    }).returning();
    res.status(201).json(newMentor[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create mentor' });
  }
});

// メンター更新
app.put('/api/mentors/:id', async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);
    const { name, course, photo_url } = req.body;
    
    // 名前は必須
    if (!name?.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    // メンター情報を更新
    const updatedMentor = await db.update(mentors)
      .set({
        name: name.trim(),
        course: course?.trim() || null,
        photo_url: photo_url?.trim() || null,
        updated_at: new Date()
      })
      .where(eq(mentors.id, mentorId))
      .returning();
    
    if (updatedMentor.length === 0) {
      return res.status(404).json({ error: 'Mentor not found' });
    }
    
    res.json(updatedMentor[0]);
  } catch (error) {
    console.error('Error updating mentor:', error);
    res.status(500).json({ error: 'Failed to update mentor' });
  }
});

// メンター削除
app.delete('/api/mentors/:id', async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);
    
    // 関連するメッセージも削除
    await db.delete(messages).where(eq(messages.mentor_id, mentorId));
    
    // メンターを削除
    const deletedMentor = await db.delete(mentors)
      .where(eq(mentors.id, mentorId))
      .returning();
    
    if (deletedMentor.length === 0) {
      return res.status(404).json({ error: 'Mentor not found' });
    }
    
    res.json({ message: 'Mentor deleted successfully', mentor: deletedMentor[0] });
  } catch (error) {
    console.error('Error deleting mentor:', error);
    res.status(500).json({ error: 'Failed to delete mentor' });
  }
});

// 特定メンターのメッセージ一覧
app.get('/api/mentors/:id/messages', async (req, res) => {
  try {
    const mentorId = parseInt(req.params.id);
    const mentorMessages = await db.select()
      .from(messages)
      .where(eq(messages.mentor_id, mentorId));
    res.json(mentorMessages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// メッセージ関連API
app.get('/api/messages', async (req, res) => {
  try {
    // Join messages with mentor information
    const allMessages = await db
      .select({
        id: messages.id,
        mentor_id: messages.mentor_id,
        audio_file_path: messages.audio_file_path,
        original_filename: messages.original_filename,
        file_size: messages.file_size,
        uploaded_at: messages.uploaded_at,
        mentor: {
          id: mentors.id,
          name: mentors.name,
          photo_url: mentors.photo_url,
          course: mentors.course,
        }
      })
      .from(messages)
      .leftJoin(mentors, eq(messages.mentor_id, mentors.id))
      .orderBy(messages.uploaded_at);
    
    res.json(allMessages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// 音声メッセージアップロード
app.post('/api/messages', upload.single('audio'), async (req: any, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Audio file is required' });
    }

    const { mentor_id, recorded_at, metadata } = req.body;
    const audioFilePath = `/uploads/${req.file.filename}`;
    
    const newMessage = await db.insert(messages).values({
      mentor_id: parseInt(mentor_id),
      audio_file_path: audioFilePath,
      original_filename: req.file.originalname,
      file_size: req.file.size,
      recorded_at: recorded_at ? new Date(recorded_at) : new Date(),
      metadata: metadata || null,
    }).returning();
    
    res.status(201).json(newMessage[0]);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload message' });
  }
});

// メッセージ削除（音声ファイルも削除）
app.delete('/api/messages/:id', async (req, res) => {
  try {
    const messageId = parseInt(req.params.id);
    
    // 削除するメッセージ情報を取得（ファイルパス取得のため）
    const messageToDelete = await db.select()
      .from(messages)
      .where(eq(messages.id, messageId));
    
    if (messageToDelete.length === 0) {
      return res.status(404).json({ error: 'Message not found' });
    }
    
    // 音声ファイルを削除
    const audioFilePath = path.join(uploadDir, path.basename(messageToDelete[0].audio_file_path));
    if (fs.existsSync(audioFilePath)) {
      fs.unlinkSync(audioFilePath);
    }
    
    // データベースからメッセージレコードを削除
    const deletedMessage = await db.delete(messages)
      .where(eq(messages.id, messageId))
      .returning();
    
    res.json({ 
      message: 'Message and audio file deleted successfully', 
      deletedMessage: deletedMessage[0] 
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ error: 'Failed to delete message' });
  }
});


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});