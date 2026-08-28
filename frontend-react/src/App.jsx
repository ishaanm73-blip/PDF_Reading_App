import { useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function App() {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState('')
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([])
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState('')

  async function uploadPdf(event) {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return
    setFile(selectedFile)
    setUploadMessage('')
    setError('')
    setUploading(true)
    const formData = new FormData()
    formData.append('file', selectedFile)
    try {
      const response = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: formData })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Upload failed')
      setUploadMessage(`${data.chunks} text chunks indexed`)
    } catch (uploadError) {
      setError(uploadError.message)
    } finally {
      setUploading(false)
    }
  }

  async function askQuestion(event) {
    event.preventDefault()
    const trimmedQuestion = question.trim()
    if (!trimmedQuestion || asking) return
    const history = messages.map((message) => message.content)
    setMessages((current) => [...current, { role: 'user', content: trimmedQuestion }])
    setQuestion('')
    setAsking(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmedQuestion, history }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Question failed')
      setMessages((current) => [...current, { role: 'assistant', content: data.answer, context: data.context }])
    } catch (askError) {
      setError(askError.message)
    } finally {
      setAsking(false)
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar"><div className="brand-mark">P</div><div><p className="eyebrow">DOCUMENT INTELLIGENCE</p><h1>Papertrail</h1></div><span className="status-dot">Local workspace</span></header>
      <section className="intro"><p className="eyebrow">READ WITH CONTEXT</p><h2>Your PDF, in conversation.</h2><p className="intro-copy">Drop in a document, then ask precise questions about what is inside.</p></section>
      <section className="workspace">
        <aside className="library-panel"><div className="panel-heading"><span className="eyebrow">LIBRARY</span><span className="count-badge">{file ? '01' : '00'}</span></div><label className="upload-zone" htmlFor="pdf-upload"><span className="upload-icon">+</span><strong>{uploading ? 'Indexing document...' : 'Add a PDF'}</strong><span>PDF files up to your server limit</span><input id="pdf-upload" type="file" accept="application/pdf" onChange={uploadPdf} disabled={uploading} /></label>{file && <div className="file-row"><span className="file-type">PDF</span><div><strong>{file.name}</strong><small>{uploadMessage || 'Preparing document'}</small></div></div>}<div className="tip"><span>i</span><p>Answers are grounded in the text you upload.</p></div></aside>
        <section className="chat-panel"><div className="chat-heading"><div><span className="eyebrow">CURRENT THREAD</span><h3>{file ? 'Ask about your document' : 'Start by adding a document'}</h3></div><span className="connection">● API ready</span></div><div className="messages" aria-live="polite">{messages.length === 0 && <div className="empty-state"><span className="empty-line" /><p>Your questions and answers will appear here.</p></div>}{messages.map((message, index) => <article className={`message ${message.role}`} key={`${message.role}-${index}`}><span className="message-label">{message.role === 'user' ? 'YOU' : 'PAPERTRAIL'}</span><p>{message.content}</p>{message.context && <details><summary>View source context</summary><p>{message.context}</p></details>}</article>)}{asking && <div className="message assistant"><span className="message-label">PAPERTRAIL</span><p className="thinking">Thinking<span>.</span><span>.</span><span>.</span></p></div>}</div><form className="composer" onSubmit={askQuestion}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a question about your PDF..." disabled={asking} /><button type="submit" aria-label="Send question" disabled={!question.trim() || asking}>↗</button></form>{error && <p className="error-message">{error}</p>}</section>
      </section>
      <footer>Papertrail <span>·</span> powered by your document library</footer>
    </main>
  )
}

export default App
