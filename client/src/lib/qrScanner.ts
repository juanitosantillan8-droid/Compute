import jsQR from 'jsqr';

let videoElement: HTMLVideoElement | null = null;
let canvasElement: HTMLCanvasElement | null = null;
let canvasContext: CanvasRenderingContext2D | null = null;
let animationFrame: number | null = null;

/**
 * Start QR code scanner
 * @param container Element to place the scanner
 * @param onScan Callback function when QR code is detected
 */
export const startScanner = async (container: HTMLElement, onScan: (result: string) => void) => {
  // Stop any existing scanner
  stopScanner();
  
  // Create video element
  videoElement = document.createElement('video');
  videoElement.style.width = '100%';
  videoElement.style.height = '100%';
  
  // Create canvas element
  canvasElement = document.createElement('canvas');
  canvasElement.style.display = 'none';
  
  // Append elements to container
  container.innerHTML = '';
  container.appendChild(videoElement);
  container.appendChild(canvasElement);
  
  // Get canvas context
  canvasContext = canvasElement.getContext('2d');
  
  try {
    // Get user media
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' }
    });
    
    videoElement.srcObject = stream;
    videoElement.setAttribute('playsinline', 'true'); // Required for iOS
    videoElement.play();
    
    // Start scanning loop
    requestAnimationFrame(tick);
  } catch (error) {
    console.error('Error starting camera:', error);
    container.innerHTML = `
      <div class="p-4 text-center text-red-500">
        Error accessing camera. Please check permissions.
      </div>
    `;
  }
  
  // Scanning function
  function tick() {
    if (!videoElement || !canvasElement || !canvasContext) return;
    
    if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA) {
      // Set canvas dimensions
      canvasElement.height = videoElement.videoHeight;
      canvasElement.width = videoElement.videoWidth;
      
      // Draw video frame to canvas
      canvasContext.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
      
      // Get image data
      const imageData = canvasContext.getImageData(0, 0, canvasElement.width, canvasElement.height);
      
      // Scan for QR code
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert'
      });
      
      // If QR code found
      if (code) {
        // Call callback with result
        onScan(code.data);
        // Stop scanner
        stopScanner();
        return;
      }
    }
    
    // Continue scanning
    animationFrame = requestAnimationFrame(tick);
  }
};

/**
 * Stop QR code scanner
 */
export const stopScanner = () => {
  // Stop animation frame
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  
  // Stop video stream
  if (videoElement && videoElement.srcObject) {
    const tracks = (videoElement.srcObject as MediaStream).getTracks();
    tracks.forEach(track => track.stop());
    videoElement.srcObject = null;
  }
  
  // Clear elements
  videoElement = null;
  canvasElement = null;
  canvasContext = null;
};
