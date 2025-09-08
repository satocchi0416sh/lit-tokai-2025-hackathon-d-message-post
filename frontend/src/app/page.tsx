'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

interface Post {
  id: number
  title: string
  content: string
  createdAt: string
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/posts`)
      setPosts(response.data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !content) return

    try {
      await axios.post(`${API_URL}/api/posts`, { title, content })
      setTitle('')
      setContent('')
      fetchPosts()
    } catch (error) {
      console.error('Error creating post:', error)
    }
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>シンプルな掲示板</h1>
      
      <form onSubmit={handleSubmit} style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '5px' }}>
        <div style={{ marginBottom: '15px' }}>
          <input
            type="text"
            placeholder="タイトル"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: '100%', padding: '8px', fontSize: '16px' }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <textarea
            placeholder="内容"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ width: '100%', padding: '8px', fontSize: '16px', minHeight: '100px' }}
          />
        </div>
        <button type="submit" style={{ padding: '10px 20px', fontSize: '16px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          投稿する
        </button>
      </form>

      <div>
        <h2>投稿一覧</h2>
        {loading ? (
          <p>読み込み中...</p>
        ) : posts.length === 0 ? (
          <p>投稿はまだありません</p>
        ) : (
          posts.map((post) => (
            <div key={post.id} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #eee', borderRadius: '5px' }}>
              <h3>{post.title}</h3>
              <p>{post.content}</p>
              <small>投稿日時: {new Date(post.createdAt).toLocaleString('ja-JP')}</small>
            </div>
          ))
        )}
      </div>
    </div>
  )
}