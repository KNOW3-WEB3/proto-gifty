
import React, { useState, useEffect, useRef, ReactNode } from 'react';

type MotionProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  threshold?: number;
  animation?: 
    | 'fade-in'
    | 'fade-up'
    | 'slide-in-right'
    | 'scale-in'
    | 'float'
    | 'blur-in';
};

export function Motion({
  children,
  className = "",
  delay = 0,
  threshold = 0.2,
  animation = 'fade-up'
}: MotionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const current = ref.current;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Delay the animation based on the delay prop
          setTimeout(() => {
            setIsVisible(true);
          }, delay);
          
          // Once it's visible, we don't need to observe anymore
          if (current) {
            observer.unobserve(current);
          }
        }
      },
      { threshold }
    );

    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) {
        observer.unobserve(current);
      }
    };
  }, [delay, threshold]);

  // Determine which animation class to use
  const animationClass = `animate-${animation}`;

  return (
    <div
      ref={ref}
      className={`${className} ${isVisible ? animationClass : 'opacity-0'}`}
      style={{
        willChange: 'transform, opacity',
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export function LazyImage({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const dataSrc = img.getAttribute('data-src');
          
          if (dataSrc) {
            img.src = dataSrc;
            img.onload = () => setIsLoaded(true);
          }
          
          observer.unobserve(img);
        }
      });
    });

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current);
      }
    };
  }, []);

  return (
    <img
      ref={imgRef}
      data-src={src}
      alt={alt}
      className={`${className} ${isLoaded ? 'image-fade-in' : 'opacity-0 blur-lg'}`}
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3C/svg%3E"
    />
  );
}
