import personImage from '../../assets/Photos/Person.jpg'
import desktopImage from '../../assets/Photos/Desktop.jpg'
import winnerImage from '../../assets/Photos/Winner.jpg'
import iPhoneImage from '../../assets/Photos/iPhone.jpg'

const following = [
  { id: 1, name: 'Johnny', image: personImage },
  { id: 2, name: 'Caroline', image: desktopImage },
  { id: 3, name: 'JK Brody', image: winnerImage, live: true },
  { id: 4, name: 'Ja Alok', image: iPhoneImage },
  
]

const Following = () => {

  return (

      <div  className="overflow-y-auto overflow-x-hidden flex flex-col flex-nowrap items-start gap-2 overflow-x-auto px-2 pb-1 scroll-smooth snap-x snap-mandatory sm:gap-3">

        {following.map(({ id, name, image, live }) => (
          <div key={id} className="flex w-10 shrink-0 snap-start flex-col items-center gap-[1px] sm:w-13">
            <button type="button" aria-label={`View ${name}`} className="relative block h-10 w-10 sm:h-12 sm:w-12">
              <span
                className={`block h-full w-full rounded-full p-[2px] ]`}
                style={{background:`${live ? "#f00":"#353535"}`}}
              >
                <span className="block h-full w-full rounded-full border-2 border-[#fff] p-[2px]">
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                  />
                </span>
              </span>
              {live && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 rounded-sm border-2 border-[#09090b] bg-red-600 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
                  LIVE
                </span>
              )}
            </button>
          </div>
        ))}
      </div>
  )
}

export default Following
