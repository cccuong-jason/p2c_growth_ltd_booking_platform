export function Logo({ className = "h-16 w-16" }: { className?: string }) {
  return (
    <img 
      src="/logo.png" 
      alt="P2C Growth Logo" 
      className={`${className} object-contain`}
    />
  );
}
