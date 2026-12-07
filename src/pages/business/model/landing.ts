import heroImage from '@shared/assets/images/background-hero.jpg'
import registrationImage from '@shared/assets/images/background-auth.jpg'

interface BusinessLandingConfig {
  heroImage: string | null
  registrationImage: string | null
  registrationTo: string | null
}

// Фоны можно импортировать из assets или указать пути из public.
// Маршрут отдельной регистрации подключается, когда он будет готов.
export const businessLanding: BusinessLandingConfig = {
  heroImage,
  registrationImage,
  registrationTo: null,
}

