import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import CardCreatorActions from './CardCreatorActions'
import { formatProductPrice, productItems } from '../../assets/ProductDummyData'
import { useAuth } from '../../lib/AuthContext'
import { useAuthModal } from '../../lib/AuthModalContext'

const FeaturedProductCard = ({ product }) => {
  const { user } = useAuth()
  const { openAuthModal } = useAuthModal()
  const [isFollowing, setIsFollowing] = useState(false)
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLiked, setIsLiked] = useState(false)

  return (
    <article className="min-w-0 text-zinc-900">
      <div className="group relative overflow-hidden rounded-lg bg-zinc-100">
        <Link to={`/store/${product.id}`} aria-label={`View ${product.title}`} className="block">
          <div className="aspect-square overflow-hidden">
            <img
              src={product.image}
              alt={product.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        </Link>
        <button
          type="button"
          onClick={() => user ? setIsLiked((liked) => !liked) : openAuthModal('login')}
          aria-label={`${isLiked ? 'Unlike' : 'Like'} ${product.title}`}
          aria-pressed={isLiked}
          className={`absolute bottom-3 right-3 grid size-9 place-items-center rounded-lg bg-white shadow-md transition duration-200 hover:scale-105 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 ${
            isLiked ? 'text-black' : 'text-zinc-900'
          }`}
        >
          <Heart
            size={18}
            fill={isLiked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>
      <div className="mt-3 flex items-end gap-3">
        <Link
          to={`/store/${product.id}`}
          className="min-w-0 flex-1"
          aria-label={`View ${product.title}`}
        >
          <h3 className="truncate font-semibold">{product.title}</h3>
          <p className="mt-1 truncate text-sm text-zinc-500">{product.seller}</p>
          <p className="mt-1 text-sm font-medium text-zinc-900">
            {formatProductPrice(product)}
          </p>
        </Link>
        <CardCreatorActions
          creatorName={product.seller}
          isFollowing={isFollowing}
          isSubscribed={isSubscribed}
          onToggleFollow={() => setIsFollowing((following) => !following)}
          onSubscribe={() => setIsSubscribed(true)}
        />
      </div>
    </article>
  )
}

const FeaturedProducts = () => (
  <section
    id="FeaturedProducts"
    className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6"
    aria-labelledby="featured-products-heading"
  >
    <h2
      id="featured-products-heading"
      className="mb-5 text-xl font-semibold text-zinc-900"
    >
      Featured products
    </h2>
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {productItems.map((product) => (
        <FeaturedProductCard key={product.id} product={product} />
      ))}
    </div>
  </section>
)

export default FeaturedProducts
