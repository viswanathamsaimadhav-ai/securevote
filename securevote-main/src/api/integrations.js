// External Base44 integrations were removed during the Supabase migration.
// Add Supabase Edge Functions if the project later needs email, SMS, or AI integrations.
const unavailable = (name) => async () => { throw new Error(`${name} is not configured. Implement it as a Supabase Edge Function first.`); };
export const Core = {};
export const InvokeLLM = unavailable('AI assistant');
export const SendEmail = unavailable('Email');
export const SendSMS = unavailable('SMS');
export const UploadFile = unavailable('File upload');
export const GenerateImage = unavailable('Image generation');
export const ExtractDataFromUploadedFile = unavailable('File extraction');
