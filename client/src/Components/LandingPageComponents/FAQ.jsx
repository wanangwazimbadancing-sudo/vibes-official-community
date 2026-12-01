import { useState } from "react";
import { faqs } from "../.././assets/FAQdummyData";
import { Minus, Plus } from "lucide-react";
const FAQ = () => {
const [openIndex, setOpenIndex] = useState(-1);



    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? -1 : index);
    };

    return (
         <div className='w-full flex justify-center'>
   <div id="FAQ" className=" flex items-center justify-center md:w-[70vw] lg:w-[70vw] py-12 px-4">
                <div className="w-full max-w-3xl">
                    <div className="text-center mb-12">
                        <p className="text-sm font-medium tracking-wider text-zinc-400 mb-2">FAQ'S</p>
                        <h1 className="text-3xl font-medium text-zinc-100">Everything you need to know</h1>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div key={index}>
                                <div className="border border-zinc-800 rounded-lg overflow-hidden">
                                    <button onClick={() => toggleFAQ(index)} className="w-full flex items-center justify-between p-4 text-left hover:bg-zinc-900 transition-colors">
                                        <span className="text-sm text-zinc-200 pr-4">{faq.question}</span>
                                        <span className="shrink-0">
                                            {openIndex === index ? (
                                               <div className='size-7 rounded-full bg-zinc-800 flex items-center justify-center cursor-pointer'>
                                                <Minus size={20} />
                                               </div>
                                            ) : (
                                                <div className='size-7 rounded-full bg-zinc-800 flex items-center justify-center cursor-pointer'>
                                                    <Plus size={20} />
                                                </div>
                                            )}
                                        </span>
                                    </button>
                                </div>

                                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${openIndex === index ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="px-5 py-4">
                                        <p className="text-sm font-light text-zinc-400 leading-relaxed">
                                            {faq.answer}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default FAQ
