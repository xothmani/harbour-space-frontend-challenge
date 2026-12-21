/** Subset of the frontend-master.json contract that the page actually uses. */
export interface BlockDto {
  type: string
  data: string
}
export interface ImageDto {
  src?: string
}
export interface FaqItemDto {
  type: string
  question: string
  answer: BlockDto[]
}
export interface ScholarshipDto {
  slug: string
  scholarship: {
    name: string
    description: BlockDto[]
    about: BlockDto[]
    location: { name: string }
    scholarship_start_date: string
    application_end_date: string
    duration: number
    position?: string
    tuition: number
    total_value: number
    stipend_per_month: number
    stipend_per_year: number
    remaining: number
    study_commitment: number
    study_commitment_text: string
    internship_commitment: number
    internship_commitment_text: string
    courses: number
    credits: number
    degree: string
    what_you_will_learn: Array<{ title: string; data: string }>
    faqs: { items: FaqItemDto[]; categories: string[] }
    program: { name: string; about?: string; photos?: ImageDto[] }
    company: { name: string; logo_dark?: ImageDto; logo_light?: ImageDto }
  }
}
