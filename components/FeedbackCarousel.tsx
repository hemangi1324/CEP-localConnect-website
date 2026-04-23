'use client';

import React, { useEffect, useState, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Card, CardContent } from '@/components/ui/card';
import { UserCircle2, Quote } from 'lucide-react';

export default function FeedbackCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: 'start' });
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We are using curated, summarized feedback for quality assurance.
    const hardcodedFeedback = [
      {
        name: 'Satish Satav',
        text: 'Since retiring from the private sector, I\'ve enjoyed the relaxation but missed social interaction. I\'m looking forward to using this platform for part-time work and financial guidance.'
      },
      {
        name: 'Eknath Shivram Satav',
        text: 'Retirement has been peaceful, but adapting to new technology was challenging. I am excited to offer my years of experience in education by mentoring young people and consulting on this platform.'
      },
      {
        name: 'Pramod Karve',
        text: 'After retiring from Defence, I felt a lack of purpose. I am looking for part-time job opportunities where I can utilize my skills and engage with others through the skill-sharing platform.'
      },
      {
        name: 'Sanjay A Thool',
        text: 'Coming from the government sector, I wanted a way to stay active despite some health constraints. Finding part-time work and sharing my skills here has been a great fit for my retirement.'
      }
    ];
    setFeedback(hardcodedFeedback);
    setLoading(false);
  }, []);

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  if (loading) {
    return (
      <div className="w-full flex justify-center py-12">
        <div className="animate-pulse flex space-x-4">
          <div className="h-32 w-64 bg-slate-200 rounded-lg"></div>
          <div className="h-32 w-64 bg-slate-200 rounded-lg hidden md:block"></div>
          <div className="h-32 w-64 bg-slate-200 rounded-lg hidden lg:block"></div>
        </div>
      </div>
    );
  }

  if (feedback.length === 0) {
    return null; // Don't show if there's no feedback
  }

  return (
    <section className="py-20 px-4 bg-slate-50 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-100/50 blur-3xl" />
        <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-200/50 blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">
            Hear From Our Community
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Real stories from people making a difference on our platform.
          </p>
        </div>

        <div className="relative">
          <div className="overflow-hidden cursor-grab active:cursor-grabbing" ref={emblaRef}>
            <div className="flex -ml-4">
              {feedback.map((item, index) => (
                <div 
                  className="flex-[0_0_100%] min-w-0 md:flex-[0_0_50%] lg:flex-[0_0_33.33%] pl-4" 
                  key={index}
                >
                  <Card className="h-full border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm group">
                    <CardContent className="p-8 flex flex-col h-full">
                      <Quote className="w-10 h-10 text-blue-200 mb-6 group-hover:text-blue-400 transition-colors duration-300" />
                      <p className="text-slate-700 leading-relaxed flex-grow italic mb-6">
                        "{String(item.text).length > 150 ? String(item.text).substring(0, 150) + '...' : item.text}"
                      </p>
                      
                      <div className="flex items-center mt-auto">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white ring-4 ring-blue-50 shadow-sm mr-4">
                          <UserCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-sm text-slate-500">Community Member</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          <button
            className="absolute -left-4 md:-left-12 top-1/2 -translate-y-1/2 w-10 h-10 md:w-14 md:h-14 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-600 hover:text-blue-600 hover:scale-110 transition-all focus:outline-none"
            onClick={scrollPrev}
            aria-label="Previous testimonial"
          >
            ←
          </button>
          
          <button
            className="absolute -right-4 md:-right-12 top-1/2 -translate-y-1/2 w-10 h-10 md:w-14 md:h-14 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-600 hover:text-blue-600 hover:scale-110 transition-all focus:outline-none"
            onClick={scrollNext}
            aria-label="Next testimonial"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}
