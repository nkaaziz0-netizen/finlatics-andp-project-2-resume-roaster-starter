import { useState } from 'react'

function App() {
  const [resume, setResume] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const remaining = 200 - resume.length
  const isValid = resume.length >= 200

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!isValid || isLoading) return

    setIsLoading(true)
    setResult(null)
    setError('')

    try {
      const response = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeText: resume }),
      })

      const text = await response.text()
      let data = null

      if (text) {
        try {
          data = JSON.parse(text)
        } catch {
          throw new Error('The server returned an invalid response. Make sure the API server is running.')
        }
      }

      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status}).`)
      }

      if (!data?.roast) {
        throw new Error('The server returned no roast.')
      }

      setResult({ roast: data.roast, model: data.model })
    } catch (requestError) {
      setError(requestError.message || 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#fffaf5] text-[#1e1b16]">
      <div className="pointer-events-none absolute left-[-8rem] top-[-10rem] h-80 w-80 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-12rem] right-[-8rem] h-96 w-96 rounded-full bg-amber-100/70 blur-3xl" />

      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-6 py-6 sm:px-10">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#ff6b35] shadow-[0_8px_20px_rgba(255,107,53,0.22)]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-white" strokeWidth="2" aria-hidden="true">
              <path d="M8.5 3.5h7v4h2v13h-11v-13h2v-4Z" />
              <path d="M9 10.5h6M9 14h6M9 17.5h4" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-tight">Resume<span className="text-[#ff6b35]">Roaster</span></span>
        </div>
        <span className="rounded-full border border-orange-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#9a5a30] shadow-sm">
          AI-powered brutal honesty
        </span>
      </nav>

      <section className="relative mx-auto max-w-5xl px-6 pb-16 pt-10 sm:px-10 sm:pt-14">
        <header className="mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#d9532a]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b35]" />
            Your resume needs feedback
          </div>
          <h1 className="text-5xl font-black tracking-[-0.045em] text-[#201c17] sm:text-6xl lg:text-7xl">
            Get roasted.
            <span className="block text-[#ff6b35]">Get hired.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#70685f] sm:text-lg">
            Paste your resume and let AI serve up the honest, useful feedback you actually need.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="rounded-[1.75rem] border border-[#eadfd4] bg-white p-2 shadow-[0_20px_60px_rgba(96,63,32,0.10)] transition-shadow focus-within:border-orange-300 focus-within:shadow-[0_20px_60px_rgba(255,107,53,0.12)]">
            <label htmlFor="resume" className="sr-only">Paste your resume</label>
            <textarea
              id="resume"
              value={resume}
              onChange={(event) => setResume(event.target.value)}
              disabled={isLoading}
              placeholder="Paste your resume here..."
              className="min-h-56 w-full resize-none rounded-[1.25rem] border-0 bg-transparent px-5 py-5 text-[15px] leading-7 text-[#302c27] outline-none placeholder:text-[#aaa298] disabled:cursor-not-allowed disabled:opacity-60"
            />
            <div className="flex items-center justify-between gap-4 border-t border-[#f1ebe5] px-3 py-3">
              <div className="text-xs font-medium">
                {resume.length === 0 ? (
                  <span className="text-[#9b948b]">Minimum 200 characters</span>
                ) : isValid ? (
                  <span className="text-[#4d8a5b]">✓ Ready to roast</span>
                ) : (
                  <span className="text-[#c66a3d]">{remaining} characters to go</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-[#aaa298] sm:inline">{resume.length} chars</span>
                <button
                  type="submit"
                  disabled={!isValid || isLoading}
                  className="inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-xl bg-[#ff6b35] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(255,107,53,0.25)] transition-all hover:bg-[#f45a25] hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-[#d9d1c9] disabled:shadow-none disabled:translate-y-0"
                >
                  {isLoading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Roasting...
                    </>
                  ) : (
                    <>
                      Roast my resume
                      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                        <path d="M4 10h12M11 5l5 5-5 5" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {result && (
          <section className="animate-fade-in mx-auto mt-8 max-w-3xl overflow-hidden rounded-[1.75rem] border border-[#eadfd4] bg-white shadow-[0_20px_60px_rgba(96,63,32,0.08)]" aria-live="polite">
            <div className="flex items-center justify-between border-b border-[#f1ebe5] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#b3a99e]">Groq resume roast</p>
                <h2 className="mt-1 text-xl font-black tracking-tight text-[#252019]">The honest verdict</h2>
              </div>
              <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#d9532a]">
                AI feedback
              </span>
            </div>
            <div className="px-6 py-6 sm:px-8">
              <div className="whitespace-pre-wrap text-[15px] leading-7 text-[#665f56]">{result.roast}</div>
              {result.model && (
                <p className="mt-6 border-t border-[#f1ebe5] pt-4 text-xs text-[#aaa298]">Generated with Groq · {result.model}</p>
              )}
            </div>
          </section>
        )}
        {error && (
          <div className="mt-4 max-w-3xl rounded-lg bg-red-50 p-4 text-sm text-red-700" role="alert">
            <svg className="mr-3 h-5 w-5 flex-shrink-0 text-red-700" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13h-2v6h2V5zm0 8h-2v2h2v-2z" />
            </svg>
            <span className="block sm:inline">{error}</span>
          </div>
        )}
      </section>
    </main>
  )
}

export default App
