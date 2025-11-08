"use client";
import { useEffect, useState } from 'react';

const IMAGES = [
  'https://images.pexels.com/photos/1640774/pexels-photo-1640774.jpeg', // Pasta dish
  'https://images.pexels.com/photos/1639562/pexels-photo-1639562.jpeg', // Fresh ingredients
  'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',   // Colorful vegetables
  'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg',   // Pancakes
  'https://images.pexels.com/photos/1099680/pexels-photo-1099680.jpeg'  // Healthy bowl
];

export function HeroBg() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIndex(i => (i + 1) % IMAGES.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative h-56 md:h-72 lg:h-96 overflow-hidden rounded-b-lg">
      {IMAGES.map((src, i) => (
        <img
          key={i}
          src={src}
          alt="food background"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute inset-0 bg-black/30 mix-blend-multiply" />
      <div className="absolute inset-0 flex items-center justify-center">
        <h2 className="text-3xl md:text-4xl lg:text-5xl text-white font-headline font-bold drop-shadow-lg">Cook Smart, Eat Well</h2>
      </div>
    </div>
  );
}
