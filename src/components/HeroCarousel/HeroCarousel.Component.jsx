import React from 'react';
import HeroSlider from 'react-slick';
import { NextArrow, PrevArrow } from './Arrows.Component.jsx';

const images = [
  'https://media.themoviedb.org/t/p/w1920_and_h800_multi_faces/rw9fSaQ4jkm4tDwn5qIXWBRmNEs.jpg',
  'https://media.themoviedb.org/t/p/w1920_and_h800_multi_faces/fS3OVEfYkW1BNRydu1GZrfdbqvu.jpg',
  'https://media.themoviedb.org/t/p/w1920_and_h800_multi_faces/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg',
  'https://media.themoviedb.org/t/p/w1920_and_h800_multi_faces/by8z9Fe8y7p4jo2YlW2SZDnptyT.jpg',
];

export default function HeroCarousel() {
  return (
    <HeroSlider arrows dots infinite slidesToShow={1} slidesToScroll={1}
      speed={500} autoplay autoplaySpeed={4000} cssEase="linear"
      responsive={[{breakpoint: 1023, settings: {dots: false, autoplaySpeed: 2000}}]}
      nextArrow={<NextArrow />} prevArrow={<PrevArrow />}>
      {images.map((src, index) => (
        <div className="w-full h-56 md:h-80 lg:h-96 lg:px-2 py-3" key={src}>
          <img src={src} loading={index ? 'lazy' : 'eager'} alt="Hero Banner"
            className="w-full h-full rounded-md object-cover" />
        </div>
      ))}
    </HeroSlider>
  );
}
