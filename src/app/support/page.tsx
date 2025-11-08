import Image from 'next/image';

export default function SupportPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-pink-200 via-blue-100 to-purple-200 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
      <div className="bg-white/80 dark:bg-gray-900/90 rounded-3xl shadow-2xl p-8 max-w-lg w-full flex flex-col items-center border border-pink-200 dark:border-pink-700">
        <Image
          src="https://picsum.photos/seed/sahil/220/280"
          alt="Sahil Girhepunje - Creator"
          width={220}
          height={280}
          className="rounded-2xl border-4 border-pink-400 mb-4 shadow-lg"
        />
        <h1 className="text-3xl font-bold text-gradient-food mb-2 drop-shadow">WhisperChef Support</h1>
        <p className="text-lg font-semibold mb-2 text-pink-700 dark:text-pink-300">Created by: Sahil Girhepunje</p>
        <p className="text-base mb-4 text-gray-700 dark:text-gray-200">If you need help, support, or want to give feedback, contact me directly:</p>
        <div className="bg-pink-100 dark:bg-pink-900/60 rounded-xl p-4 w-full mb-4 flex flex-col items-center">
          <span className="font-bold text-lg text-pink-700 dark:text-pink-200">Mobile: <a href="tel:9834587114" className="underline">9834587114</a></span>
          <span className="font-bold text-lg text-pink-700 dark:text-pink-200">WhatsApp: <a href="https://wa.me/919834587114" target="_blank" rel="noopener noreferrer" className="underline">Message on WhatsApp</a></span>
        </div>
        <p className="text-base text-gray-600 dark:text-gray-300 text-center">Thank you for using WhisperChef!<br/>Your feedback and support help make this project better.</p>
      </div>
    </div>
  );
}
