export default function TestButtons() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold mb-8">Tugmalarni Test Qilish</h1>
      
      <div className="space-y-4 max-w-md">
        {/* Oddiy HTML link */}
        <a 
          href="/login" 
          className="block w-full px-6 py-3 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700"
        >
          1. Login (HTML Link)
        </a>

        {/* HTML Button with onclick */}
        <button
          onClick={() => window.location.href = '/register'}
          className="block w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          2. Register (Button with onClick)
        </button>

        {/* Direct navigation */}
        <a 
          href="/dashboard" 
          className="block w-full px-6 py-3 bg-purple-600 text-white text-center rounded-lg hover:bg-purple-700"
        >
          3. Dashboard (HTML Link)
        </a>

        {/* Test main site */}
        <a 
          href="/" 
          className="block w-full px-6 py-3 bg-gray-600 text-white text-center rounded-lg hover:bg-gray-700"
        >
          4. Bosh Sahifa (Home)
        </a>
      </div>

      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <p className="text-sm">
          <strong>Test:</strong> Har bir tugmani bosing. Agar birortasi ishlamasa, 
          brauzer console'ni tekshiring (F12 → Console).
        </p>
      </div>
    </div>
  );
}

