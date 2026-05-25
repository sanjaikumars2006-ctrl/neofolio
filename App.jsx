import { AnimatePresence } from 'framer-motion'
import { startTransition, useEffect, useState } from 'react'
import { AboutSection } from './components/AboutSection'
import { Chatbot } from './components/Chatbot'
import { ContactSection } from './components/ContactSection'
import { CursorGlow } from './components/CursorGlow'
import { Footer } from './components/Footer'
import { HeroSection } from './components/HeroSection'
import { Loader } from './components/Loader'
import { Navbar } from './components/Navbar'
import { ParticlesBackground } from './components/ParticlesBackground'
import { ProjectsSection } from './components/ProjectsSection'
import { ScrollProgress } from './components/ScrollProgress'
import { SkillsSection } from './components/SkillsSection'
import {
  chatbotStarters,
  defaultProjects,
  getChatbotReply,
} from './data/siteData'
import { useAmbientAudio } from './hooks/useAmbientAudio'

const STORAGE_KEY = 'neofolio-projects'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [theme, setTheme] = useState('cyan')
  const [projects, setProjects] = useState(defaultProjects)
  const [activeCategory, setActiveCategory] = useState('All')
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Welcome to NeoFolio. Ask about SANJAIKUMAR S, technical skills, contact details, or the GitHub profile.',
    },
  ])
  const { isPlaying, toggleAudio } = useAmbientAudio()

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 2200)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    const savedProjects = window.localStorage.getItem(STORAGE_KEY)

    if (savedProjects) {
      setProjects(JSON.parse(savedProjects))
    }
  }, [])

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  }, [projects])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const filteredProjects =
    activeCategory === 'All'
      ? projects
      : projects.filter((project) => project.category === activeCategory)

  const handleCategoryChange = (category) => {
    startTransition(() => {
      setActiveCategory(category)
    })
  }

  const sendMessage = (content) => {
    const trimmed = content.trim()

    if (!trimmed) {
      return
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
    }

    setMessages((current) => [...current, userMessage])
    setChatInput('')
    setIsTyping(true)

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: getChatbotReply(trimmed),
        },
      ])
      setIsTyping(false)
    }, 900)
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[color:var(--bg-primary)] text-slate-100 transition-colors duration-700">
      <ScrollProgress />
      <ParticlesBackground />
      <CursorGlow />

      <AnimatePresence>{isLoading && <Loader />}</AnimatePresence>

      <div className="relative z-10 pb-8">
        <Navbar
          theme={theme}
          onToggleTheme={() =>
            setTheme((current) => (current === 'cyan' ? 'infra' : 'cyan'))
          }
          isPlaying={isPlaying}
          onToggleAudio={toggleAudio}
        />

        <main>
          <HeroSection />
          <AboutSection />
          <SkillsSection />
          <ProjectsSection
            activeCategory={activeCategory}
            onCategoryChange={handleCategoryChange}
            projects={filteredProjects}
          />
          <ContactSection />
        </main>

        <Footer />
      </div>

      <Chatbot
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((current) => !current)}
        input={chatInput}
        onInputChange={setChatInput}
        onSend={(event) => {
          event.preventDefault()
          sendMessage(chatInput)
        }}
        messages={messages}
        starters={chatbotStarters}
        onQuickPrompt={sendMessage}
        isTyping={isTyping}
      />
    </div>
  )
}

export default App
