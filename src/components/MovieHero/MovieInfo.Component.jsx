import React, {useState, useContext} from 'react';
import { MovieContext } from '../../Context/Movie.Context.jsx';
import PaymentModal from '../PaymentModal/PaymentModal.Component.jsx';

const MovieInfo = () => {
    const {movie} = useContext(MovieContext);
    const genres = movie.genres?.map(({name}) => name).join(", ");

  return (
    <>
        <div className= "flex flex-col gap-8">
            <h1 className="text-white text-5xl font-bold">{movie.original_title}</h1>
            <div className= "text-white flex flex-col gap-2">
                <h4>5.2k ratings</h4>
                <h4>English, Hindi, Kannada, Tamil, Telugu</h4>
                <h4>{movie.runtime} min | {genres}</h4>
            </div>
            <PurchaseButtons />
        </div>
    </>
  );
};
export default MovieInfo;

export function PurchaseButtons({mobile = false}) {
    const {movie} = useContext(MovieContext);
    const [price, setPrice] = useState(0);
    const style = 'bg-red-500 py-3 text-white font-semibold rounded-lg ' + (mobile ? 'w-full' : 'px-2');
    return (
      <div className="flex items-center gap-3 md:px-4 md:w-screen text-xl px-4">
        <PaymentModal movieId={movie.id} price={price} isOpen={price > 0}
          setIsOpen={() => setPrice(0)} />
        <button onClick={() => setPrice(149)} className={style}>Rent ₹149</button>
        <button onClick={() => setPrice(499)} className={style}>Buy ₹499</button>
      </div>
    );
}
