

export default function Footer() {
  return (
    <footer id="contact" className="bg-ink text-screen py-16 md:py-24 border-t border-fog/20 relative">
      <div className="container mx-auto px-4 md:px-8 flex flex-col items-center text-center max-w-3xl">
        
        <div className="mb-12">
          <p className="font-serif text-2xl md:text-3xl lg:text-4xl leading-tight mb-8">
            Written, produced, and lived by <br className="hidden md:block" />
            <span className="text-projector">ANSUL PATEL.</span>
          </p>
        </div>

        <nav className="mb-16 w-full max-w-sm">
          <ul className="flex flex-col md:flex-row justify-between items-center gap-6 font-sans text-sm tracking-wide uppercase">
            <li>
              <a 
                href="#" 
                className="hover:text-projector transition-colors focus:outline-none focus:ring-2 focus:ring-projector rounded px-2 py-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a 
                href="mailto:placeholder@email.com" 
                className="hover:text-projector transition-colors focus:outline-none focus:ring-2 focus:ring-projector rounded px-2 py-1"
              >
                Email
              </a>
            </li>
            <li>
              <a 
                href="/resume.pdf" 
                className="hover:text-projector transition-colors focus:outline-none focus:ring-2 focus:ring-projector rounded px-2 py-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                Resume
              </a>
            </li>
          </ul>
        </nav>

        <div className="flex flex-col items-center gap-6 mt-8">
          <p className="font-sans text-fog text-sm">
            Shot on location in Kennesaw, Georgia.
          </p>
          
          <a 
            href="#top" 
            className="font-sans text-xs uppercase tracking-widest text-fog hover:text-projector transition-colors mt-4 focus:outline-none focus:ring-2 focus:ring-projector rounded px-3 py-2"
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
