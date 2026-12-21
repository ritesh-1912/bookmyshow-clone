import React from 'react';
import { useMovieData } from '../components/useMovieData';

//Layout HOC
import DefaultlayoutHOC from '../layouts/Default.layout.jsx';

//Components
import EntertainmentCardSlider from '../components/Entertainment/EntertainmentCard.Component.jsx';
import PosterSlider from '../components/PosterSlider/PosterSlider.Component.jsx';
import HeroCarousel from '../components/HeroCarousel/HeroCarousel.Component.jsx';

const HomePage = () => {
    const popular = useMovieData('/api/movies/popular');
    const topRated = useMovieData('/api/movies/top-rated');
    const upcoming = useMovieData('/api/movies/upcoming');
    const sections = [popular, topRated, upcoming];
    const failed = sections.filter(section => section.error);

    return (
    <>
    <HeroCarousel/>
    {sections.some(section => section.data?.demo) && (
        <p className="text-center text-sm text-gray-600">Demo catalog · Sample listings with artwork from TMDB</p>
    )}
    {sections.some(section => section.loading) && <p role="status" className="text-center">Loading movies…</p>}
    {failed.length > 0 && <p role="alert" className="text-center">
        Some movies could not load. <button className="underline" onClick={() => failed.forEach(section => section.retry())}>Retry</button>
    </p>}

    <div className= "container mx-auto px-4 md:px-12 my-8">
        <PosterSlider title= "Recommended Movies" 
                      subtitle= "List of Recommended Movies"
                      posters= {popular.data?.results || []}
                      isDark = {false}
        />
    </div>

    <div className= "container mx-auto px-4 md:px-12 my-8">
        <h1 className= "text-2xl font-bold text-gray-800 sm:ml-3 ml-0 my-3">The Best of Live Events</h1>
        <EntertainmentCardSlider/>
    </div>

    <div className= "bg-premier-800 py-12">
        <div className= "container mx-auto px-4 md:px-12 my-8 flex flex-col gap-3">
            <div className= "hidden md:flex">
                <img src= "https://in.bmscdn.com/discovery-catalog/collections/tr:w-1440,h-120/premiere-rupay-banner-web-collection-202104230555.png" 
                     alt="Rupay" 
                     className= "w-full h-full "/>
            </div>
            <PosterSlider title= "Premiers" 
                          subtitle={topRated.data?.demo ? "Featured movies" : "New Releases every Friday"}
                          posters= {topRated.data?.results || []}
                          isDark = {true}
            />
        </div>
    </div>

    <div className="container mx-auto px-4 md:px-12 my-8">
        <PosterSlider title= "Online Stream Events" 
                      subtitle= "Stream Events Online!" 
                      posters= {upcoming.data?.results || []}
                      isDark = {false}
        />
    </div>
    </>
    );
};

export default DefaultlayoutHOC(HomePage);