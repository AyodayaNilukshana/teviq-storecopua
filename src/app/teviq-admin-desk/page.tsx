'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase'
import { useRouter } from 'next/navigation'

export default function AdminDesk() {
  const [chats, setChats] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [loading, setLoading] = useState(true)
  
  // Edit කිරීම සඳහා
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  // Image Upload කිරීම සඳහා
  const fileInputRef = useRef<HTMLInputElement>(null)

  const supabase = createClient()
  const router = useRouter()

  // ඔයාගේ Admin Email එක (මේකෙන් ලොග් වෙන කෙනාට විතරයි යන්න පුළුවන්)
  const ADMIN_EMAIL = 'whisperedtales38@gmail.com'

  // Quick Templates (එක ක්ලික් එකෙන් යවන්න පුළුවන් මැසේජ්)
  const templates = [
    "👋 Hello! Welcome to Teviq. How can I help you today?",
    "⏳ Please wait a moment while I check your workspace details.",
    "🚀 Your application has been successfully activated!",
    "🔧 We are looking into this technical issue. I'll update you soon."
  ]

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || user.email !== ADMIN_EMAIL) {
        router.replace('/dashboard') // Admin නෙවෙයි නම් එලවනවා!
      } else {
        setIsAuthorized(true)
        fetchAllChats()
      }
      setLoading(false)
    }
    
    checkAdmin()

    const channel = supabase
      .channel(`admin_chat_${Date.now()}`) // 👈 අලුත් නම දැම්මා
      .on('postgres_changes', { event: '*', schema: 'public', table: 'customer_chats' }, () => {
        fetchAllChats()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [router])

  const fetchAllChats = async () => {
    const { data } = await supabase.from('customer_chats').select('*').order('created_at', { ascending: true })
    if (data) setChats(data)
  }

  const sendAdminReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!replyText.trim() || !selectedUser) return

    const msg = replyText
    setReplyText('')

    await supabase.from('customer_chats').insert([
      { user_email: selectedUser, message: msg, is_admin: true }
    ])
  }

  // Template එකක් ක්ලික් කරාම ඉබේම Input එකට වැටිලා යැවෙනවා
  const useTemplate = (text: string) => {
    setReplyText(text)
  }

  // මැසේජ් එක Edit කරන Function එක
  const handleEdit = (id: string, currentText: string) => {
    setEditingId(id)
    setEditText(currentText)
  }

  const saveEdit = async (id: string) => {
    await supabase.from('customer_chats').update({ message: editText }).eq('id', id)
    setEditingId(null)
  }

  if (loading) return <div className="min-h-screen flex justify-center items-center font-bold">Verifying Security...</div>
  if (!isAuthorized) return null // අනවසර අයට මුකුත් පේන්නේ නෑ

  const uniqueUsers = Array.from(new Set(chats.map(c => c.user_email)))

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-black">
      <div className="max-w-7xl mx-auto bg-white border border-gray-300 shadow-xl flex h-[85vh]">
        
        {/* වම් පැත්ත: Users ලා */}
        <div className="w-1/4 border-r border-gray-300 bg-gray-50 flex flex-col">
          <div className="p-4 bg-black text-white font-bold tracking-widest uppercase text-sm flex justify-between items-center">
            <span>Admin Desk</span>
            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
          </div>
          <div className="overflow-y-auto flex-1 p-2">
            {uniqueUsers.map(email => (
              <button 
                key={email} 
                onClick={() => setSelectedUser(email)}
                className={`w-full text-left p-4 mb-2 border text-xs font-bold transition-colors truncate ${selectedUser === email ? 'bg-yellow-400 border-black' : 'bg-white border-gray-200 hover:border-black'}`}
              >
                {email}
              </button>
            ))}
          </div>
        </div>

        {/* මැද: Chat Area */}
        <div className="w-2/4 flex flex-col border-r border-gray-300">
          {selectedUser ? (
            <>
              <div className="p-4 border-b border-gray-300 bg-white font-bold text-sm">
                Chatting with: <span className="text-gray-500">{selectedUser}</span>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex flex-col gap-4">
                {chats.filter(c => c.user_email === selectedUser).map(msg => (
                  <div key={msg.id} className={`max-w-[80%] flex flex-col ${msg.is_admin ? 'self-end' : 'self-start'}`}>
                    
                    {/* Message Box / Image Box */}
                    {editingId === msg.id ? (
                      <div className="flex flex-col gap-2 bg-yellow-50 p-3 border border-yellow-400 rounded-xl">
                        <input 
                          type="text" 
                          value={editText} 
                          onChange={(e) => setEditText(e.target.value)} 
                          className="border border-gray-300 p-2 text-sm w-full"
                        />
                        <div className="flex gap-2">
                          <button onClick={() => saveEdit(msg.id)} className="bg-black text-white text-xs px-3 py-1 font-bold">Save</button>
                          <button onClick={() => setEditingId(null)} className="text-gray-500 text-xs px-3 py-1 font-bold">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* Image එකක් තියෙනවද බලනවා */}
                        {msg.image_url ? (
                          <img src={msg.image_url} alt="Shared image" className="rounded-xl border border-gray-200 max-w-full mb-1 shadow-sm" />
                        ) : null}

                        {/* Message එක (Image එකක් නැත්නම් විතරක් පෙන්වනවා) */}
                        {!msg.image_url && (
                          <div className={`p-3 text-sm group relative ${msg.is_admin ? 'bg-black text-white rounded-l-xl rounded-br-xl' : 'bg-white border border-gray-300 text-black rounded-r-xl rounded-bl-xl'}`}>
                            {msg.message}
                            
                            {/* Admin ට විතරක් Edit කරන්න බට්න් එකක් පෙන්වනවා */}
                            {msg.is_admin && (
                              <button 
                                onClick={() => handleEdit(msg.id, msg.message)}
                                className="absolute -left-10 top-2 opacity-0 group-hover:opacity-100 text-xs bg-gray-200 text-black px-2 py-1 rounded transition-opacity"
                              >
                                Edit
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>

              {/* Input Area */}
              <form onSubmit={sendAdminReply} className="p-4 bg-white border-t border-gray-300 flex gap-2">
                
                {/* 📸 Admin File Input (සැඟවුණු) */}
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file || !selectedUser) return
                    
                    const fileExt = file.name.split('.').pop()
                    const fileName = `${Math.random()}.${fileExt}`
                    const filePath = `admin/${fileName}`

                    // Supabase Storage එකට අප්ලෝඩ් කිරීම
                    const { error } = await supabase.storage.from('chat_images').upload(filePath, file)
                    if (!error) {
                      const { data: { publicUrl } } = supabase.storage.from('chat_images').getPublicUrl(filePath)
                      await supabase.from('customer_chats').insert([
                        { user_email: selectedUser, message: "📷 Admin sent an image", image_url: publicUrl, is_admin: true }
                      ])
                    } else {
                      console.error("Upload Error:", error)
                    }
                  }} 
                  className="hidden" 
                />

                <input 
                  type="text" 
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply..." 
                  className="flex-1 border border-gray-300 p-3 text-sm focus:outline-none focus:border-black"
                />
                
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-gray-100 border border-gray-300 px-4 hover:bg-gray-200 transition-colors" 
                  title="Attach Image"
                >
                  📎
                </button>

                <button type="submit" className="bg-black text-white px-8 font-bold hover:bg-gray-800 transition-colors">
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 font-bold tracking-widest uppercase text-sm">
              Select a conversation
            </div>
          )}
        </div>

        {/* දකුණු පැත්ත: Quick Templates */}
        <div className="w-1/4 bg-white flex flex-col">
          <div className="p-4 border-b border-gray-300 font-bold text-sm tracking-widest uppercase bg-gray-50">
            Quick Templates
          </div>
          <div className="p-4 flex flex-col gap-3 overflow-y-auto">
            {templates.map((temp, index) => (
              <button 
                key={index}
                onClick={() => useTemplate(temp)}
                className="text-left text-xs bg-gray-50 border border-gray-200 p-3 hover:border-black hover:bg-yellow-50 transition-colors rounded leading-relaxed"
              >
                {temp}
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}