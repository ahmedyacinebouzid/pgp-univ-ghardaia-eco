export function speakArabic(text, Voice) {
  const utterance = new SpeechSynthesisUtterance();

  // Set the text to be spoken
  utterance.text = text;
  console.log(Voice);

  // Set the language to Arabic
  utterance.lang = "ar";

  // Use the provided Voice if available
  if (Voice) {
    utterance.voice = Voice;
    // Speak the text
    console.log(utterance);
    window.speechSynthesis.speak(utterance); // Pass the utterance object here
  } else {
    console.error("Error: Arabic voice not found.");
  }
}
export function stopSpeaking() {
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
  }
}

export const CorrectAnswerSound = "";
