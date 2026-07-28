import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="font-serif text-5xl md:text-7xl mb-6 text-screen">404</h1>
      <p className="font-sans text-xl md:text-2xl text-fog mb-8 max-w-lg">
        The reel you are looking for was not found in the archive.
      </p>
      <Link 
        href="/" 
        className="text-projector uppercase tracking-widest text-sm hover:text-screen transition-colors duration-300"
      >
        Return to feature presentation
      </Link>
    </div>
  );
}
