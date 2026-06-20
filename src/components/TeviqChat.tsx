'use client'
import { useEffect, useState, useRef } from 'react'
import { createClient } from '@/utils/supabase'

export default function TeviqChat() {
  const [isOpen, setIsOpen] = useState(false)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const supabase = createClient()

  useEffect(() => {
    const initChat = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserEmail(user.email ?? '')
        fetchMessages(user.email ?? '')

        // 🚀 THE ULTIMATE FIX: Payload එක බලන්නේ නැතුව, වෙනසක් වුණ ගමන් Database එකෙන් අලුත්ම ටික අදිනවා (Admin Panel එක වගේමයි)
        const channel = supabase
          .channel(`customer_chat_${Date.now()}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'customer_chats' }, () => {
             // Admin මැසේජ් එකක් දැම්මත්, Edit කරත් මේක දුවලා අලුත්ම මැසේජ් ටික ගේනවා!
             fetchMessages(user.email ?? '')
          })
          .subscribe()

        return () => { supabase.removeChannel(channel) }
      }
    }
    initChat()
  }, [])

  // අලුත් මැසේජ් එකක් ආවම ඉබේම යටට Scroll වෙනවා
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  const fetchMessages = async (email: string) => {
    const { data } = await supabase.from('customer_chats').select('*').eq('user_email', email).order('created_at', { ascending: true })
    if (data) setMessages(data)
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !userEmail) return

    const msgText = newMessage
    setNewMessage('') 

    // Optimistic UI (යවපු ගමන් පේන්න)
    const tempId = `temp_${Date.now()}`
    setMessages(prev => [...prev, { id: tempId, user_email: userEmail, message: msgText, is_admin: false }])

    await supabase.from('customer_chats').insert([
      { user_email: userEmail, message: msgText, is_admin: false }
    ])
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !userEmail) return

    setIsUploading(true)
    
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${userEmail}/${fileName}`

    const { error: uploadError } = await supabase.storage.from('chat_images').upload(filePath, file)

    if (!uploadError) {
      const { data: { publicUrl } } = supabase.storage.from('chat_images').getPublicUrl(filePath)
      
      const tempId = `temp_${Date.now()}`
      setMessages(prev => [...prev, { id: tempId, user_email: userEmail, message: "📷 Sent an image", image_url: publicUrl, is_admin: false }])

      await supabase.from('customer_chats').insert([
        { user_email: userEmail, message: "📷 Sent an image", image_url: publicUrl, is_admin: false }
      ])
    }
    
    setIsUploading(false)
  }

  if (!userEmail) return null

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div className="bg-white border border-gray-200 shadow-2xl w-80 md:w-96 h-[500px] flex flex-col mb-4 transition-all">
          <div className="bg-black text-white p-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-sm">Teviq Support</h3>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">We typically reply in minutes</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white font-bold text-xl">&times;</button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-3">
            <div className="text-center text-xs text-gray-400 mb-4">Chat started</div>
            {messages.map((msg) => (
              <div key={msg.id} className={`max-w-[80%] flex flex-col ${msg.is_admin ? 'self-start' : 'self-end'}`}>
                {msg.image_url ? (
                  <img src={msg.image_url} alt="Shared image" className="rounded-xl border border-gray-200 max-w-full mb-1 shadow-sm" />
                ) : null}
                
                {!msg.image_url && (
                  <div className={`p-3 text-sm shadow-sm ${msg.is_admin ? 'bg-white border border-gray-200 text-black rounded-r-xl rounded-bl-xl' : 'bg-black text-white rounded-l-xl rounded-br-xl'}`}>
                    {msg.message}
                  </div>
                )}
              </div>
            ))}
            {isUploading && <div className="text-xs text-gray-500 self-end">Uploading image...</div>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={sendMessage} className="p-3 bg-white border-t border-gray-200 flex gap-2">
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()} 
              className="bg-gray-100 px-3 border border-gray-300 hover:bg-gray-200 transition-colors rounded"
              title="Attach Image"
            >
              📎
            </button>
            <input 
              type="text" 
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..." 
              className="flex-1 border border-gray-300 p-2 text-sm focus:outline-none focus:border-black"
            />
            <button type="submit" className="bg-yellow-400 text-black px-4 font-bold text-sm hover:bg-yellow-500 transition-colors">
              Send
            </button>
          </form>
        </div>
      )}

      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-black text-white w-14 h-14 rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform border-2 border-yellow-400"
        >
          <span className="text-2xl">💬</span>
        </button>
      )}
    </div>
  )
}