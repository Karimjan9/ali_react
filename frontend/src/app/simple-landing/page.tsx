export default function SimpleLanding() {
  return (
    <div className="min-h-screen">
      {/* Super Simple Hero */}
      <div className="bg-gradient-to-r from-blue-600 to-orange-500 text-white min-h-screen flex items-center justify-center">
        <div className="text-center max-w-4xl mx-auto p-8">
          <h1 className="text-6xl font-bold mb-6">
            Swapskil
          </h1>
          <p className="text-2xl mb-8">
            Trade Skills, Not Money
          </p>
          <p className="text-xl mb-12">
            Ko'nikmalar almashinuvi platformasi - pulsiz o'rganing va o'rgating!
          </p>

          {/* Super Simple Buttons */}
          <div className="space-y-4">
            <button
              onClick={() => {
                console.log('Login tugmasi bosildi!');
                window.location.href = '/login';
              }}
              className="w-64 px-8 py-4 bg-blue-700 text-white text-xl font-bold rounded-lg hover:bg-blue-800 active:bg-blue-900 cursor-pointer transition shadow-2xl"
              style={{ display: 'inline-block', marginRight: '1rem' }}
            >
              LOGIN
            </button>

            <button
              onClick={() => {
                console.log('Get Started tugmasi bosildi!');
                window.location.href = '/register';
              }}
              className="w-64 px-8 py-4 bg-white text-blue-600 text-xl font-bold rounded-lg hover:bg-gray-100 active:bg-gray-200 cursor-pointer transition shadow-2xl"
              style={{ display: 'inline-block' }}
            >
              GET STARTED
            </button>
          </div>

          <div className="mt-12 space-y-4">
            <button
              onClick={() => {
                console.log('Start Swapping tugmasi bosildi!');
                window.location.href = '/register';
              }}
              className="w-64 px-8 py-4 bg-orange-500 text-white text-xl font-bold rounded-lg hover:bg-orange-600 active:bg-orange-700 cursor-pointer transition shadow-2xl"
              style={{ display: 'inline-block', marginRight: '1rem' }}
            >
              START SWAPPING
            </button>

            <button
              onClick={() => {
                console.log('Learn More tugmasi bosildi!');
                window.location.href = '/how-it-works';
              }}
              className="w-64 px-8 py-4 bg-transparent border-4 border-white text-white text-xl font-bold rounded-lg hover:bg-white hover:text-blue-600 cursor-pointer transition shadow-2xl"
              style={{ display: 'inline-block' }}
            >
              LEARN MORE
            </button>
          </div>

          <div className="mt-16 text-sm opacity-75">
            <p>Bu oddiy test sahifa. Agar bu tugmalar ishlasa,</p>
            <p>asosiy sahifadagi tugmalar ham ishlashi kerak.</p>
            <br/>
            <a href="/" className="underline text-xl">← Bosh Sahifaga Qaytish</a>
          </div>
        </div>
      </div>
    </div>
  );
}

