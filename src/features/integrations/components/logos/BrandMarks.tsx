import type { ReactElement } from "react";
import { Webhook } from "lucide-react";
import { appLogoUrl } from "@/shared/lib/appLogo";
import classes from "./Logos.module.css";

interface MarkProps {
  size?: number;
}

function SearchConsoleMark({ size = 24 }: MarkProps) {
  return <img src="/brands/google-search-console.svg" width={size} height={size} alt="Google Search Console" className={classes.logo} />;
}

function GoogleAnalyticsMark({ size = 24 }: MarkProps) {
  return <img src="/brands/google-analytics.svg" width={size} height={size} alt="Google Analytics" className={classes.logo} />;
}

function BrevoMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#0B996E" role="img" aria-label="Brevo" className={classes.logo}>
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0M7.2 4.8h5.747c2.34 0 3.895 1.406 3.895 3.516 0 1.022-.348 1.862-1.09 2.588C17.189 11.812 18 13.22 18 14.785c0 2.86-2.64 5.016-6.164 5.016H7.199v-15zm2.085 1.952v5.537h.07c.233-.432.858-.796 2.249-1.226 2.039-.659 3.037-1.52 3.037-2.655 0-.998-.766-1.656-1.924-1.656zm4.87 5.266c-.766.385-1.67.748-2.76 1.11-1.229.387-2.11 1.386-2.11 2.407v2.315h2.365c2.387 0 4.149-1.34 4.149-3.155 0-1.067-.625-2.087-1.645-2.677z" />
    </svg>
  );
}

function ResendMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Resend" className={classes.logo}>
      <rect x="0.5" y="0.5" width="47" height="47" rx="10.5" fill="#FFFFFF" stroke="#E5E5E5" />
      <path transform="translate(12 12)" fill="#000000" d="M14.679 0c4.648 0 7.413 2.765 7.413 6.434s-2.765 6.434-7.413 6.434H12.33L24 24h-8.245l-8.88-8.44c-.636-.588-.93-1.273-.93-1.86 0-.831.587-1.565 1.713-1.883l4.574-1.224c1.737-.465 2.936-1.81 2.936-3.572 0-2.153-1.761-3.4-3.939-3.4H0V0z" />
    </svg>
  );
}

function SmtpMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" role="img" aria-label="SMTP server" className={classes.logo}>
      <polygon fill="#C4C4C4" points="511.402,173.657 506.53,176.734 502.513,179.212 467.816,201.091 458.244,207.073 341.333,280.399 334.923,284.416 300.91,305.781 299.115,306.891 297.235,308.089 294.5,309.798 268.605,326.035 266.213,327.659 265.956,327.745 265.7,327.916 256.043,333.983 255.701,334.154 247.753,329.198 246.3,328.257 246.044,328.086 235.019,321.164 216.901,309.798 214.85,308.516 210.492,305.781 176.478,284.416 170.068,280.399 66.66,215.448 54.439,207.842 44.696,201.689 0.598,173.999 0,173.657 0.598,173.316 1.026,173.059 44.696,145.627 54.439,139.473 116.655,100.417 122.979,96.401 156.993,75.035 163.317,71.104 249.548,16.921 261.854,16.921 340.051,66.062 401.327,104.519 458.244,140.242 464.74,144.344 467.816,146.31 490.036,160.24 510.974,173.402" />
      <path fill="#5EB2B2" d="M467.816,16.066v383.809c0,0.256,0,0.598-0.086,0.853c-0.171,4.017-2.051,7.522-4.871,10.256c-3.247,2.991-7.692,4.871-12.649,4.871H62.302c-4.957,0-9.401-1.88-12.649-4.871c-3.076-2.905-4.957-6.751-4.957-11.109V16.066C44.696,7.178,52.645,0,62.302,0h387.909C459.954,0,467.816,7.178,467.816,16.066z" />
      <g fill="#52A6A3">
        <rect x="110.759" y="71.064" width="190.508" height="25.378" />
        <rect x="110.759" y="210.646" width="289.501" height="25.378" />
        <rect x="110.759" y="280.437" width="289.501" height="25.378" />
        <rect x="110.759" y="140.855" width="289.501" height="25.378" />
      </g>
      <polygon fill="#FFFFFF" points="256.299,322.104 253.308,323.813 246.044,328.086 195.45,357.656 188.357,361.844 108.451,408.506 95.802,415.855 12.392,464.569 5.982,468.244 0.598,471.405 0.598,172.803 1.026,173.059 44.696,198.527 71.446,214.166 110.758,237.156 115.8,240.061 184.853,280.399 191.776,284.416 223.652,303.046 228.353,305.781 235.19,309.798 244.078,314.925 246.642,316.464 248.009,317.233 256.043,321.933" />
      <polygon fill="#E3E2E2" points="511.972,172.795 511.972,471.458 511.887,471.384 511.459,471.09 511.117,470.87 511.031,470.87 263.706,326.496 259.348,323.925 256.271,322.089 266.014,316.435 266.271,316.288 266.527,316.141 275.5,310.927" />
      <path fill="#EAEAEA" d="M512,441.408v29.997H0.598v-29.997c8.973-5.469,20.767-12.905,28.459-17.519l1.025-0.683l19.57-12.221l6.153-3.761l40.252-24.954l11.623-7.265l105.032-65.206l2.137-1.282l4.359-2.734l4.444-2.735l6.154-3.845l8.204-5.129c4.273-2.563,9.828-3.845,15.297-3.931c1.025-0.086,1.965-0.086,2.991,0c1.026-0.086,2.051-0.086,3.077,0c2.393,0,4.7,0.257,6.922,0.77c3.077,0.598,5.897,1.709,8.29,3.161l11.879,7.351l2.564,1.623l4.444,2.735l3.76,2.308l2.735,1.709l61.874,38.458l43.072,26.749l11.195,7.008l40.68,25.211l6.068,3.761l20.682,12.905c0.769,0.427,1.538,0.854,2.393,1.368c5.47,3.503,12.478,7.862,19.058,11.878C507.385,438.673,509.778,440.127,512,441.408z" />
    </svg>
  );
}

function SlackMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" role="img" aria-label="Slack" className={classes.logo}>
      <path fill="#de1c59" d="M27.255 80.719c0 7.33-5.978 13.317-13.309 13.317C6.616 94.036.63 88.049.63 80.719s5.987-13.317 13.317-13.317h13.309zm6.709 0c0-7.33 5.987-13.317 13.317-13.317s13.317 5.986 13.317 13.317v33.335c0 7.33-5.986 13.317-13.317 13.317-7.33 0-13.317-5.987-13.317-13.317zm0 0" />
      <path fill="#35c5f0" d="M47.281 27.255c-7.33 0-13.317-5.978-13.317-13.309C33.964 6.616 39.951.63 47.281.63s13.317 5.987 13.317 13.317v13.309zm0 6.709c7.33 0 13.317 5.987 13.317 13.317s-5.986 13.317-13.317 13.317H13.946C6.616 60.598.63 54.612.63 47.281c0-7.33 5.987-13.317 13.317-13.317zm0 0" />
      <path fill="#2eb57d" d="M100.745 47.281c0-7.33 5.978-13.317 13.309-13.317 7.33 0 13.317 5.987 13.317 13.317s-5.987 13.317-13.317 13.317h-13.309zm-6.709 0c0 7.33-5.987 13.317-13.317 13.317s-13.317-5.986-13.317-13.317V13.946C67.402 6.616 73.388.63 80.719.63c7.33 0 13.317 5.987 13.317 13.317zm0 0" />
      <path fill="#ebb02e" d="M80.719 100.745c7.33 0 13.317 5.978 13.317 13.309 0 7.33-5.987 13.317-13.317 13.317s-13.317-5.987-13.317-13.317v-13.309zm0-6.709c-7.33 0-13.317-5.987-13.317-13.317s5.986-13.317 13.317-13.317h33.335c7.33 0 13.317 5.986 13.317 13.317 0 7.33-5.987 13.317-13.317 13.317zm0 0" />
    </svg>
  );
}

function DiscordMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Discord" className={classes.logo}>
      <path fill="#5865F2" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
    </svg>
  );
}

function TeamsMark({ size = 24 }: MarkProps) {
  return <img src="/brands/microsoft-teams.svg" width={size} height={size} alt="Microsoft Teams" className={classes.logo} />;
}

function GoogleChatMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="-44 -34 567.4 568" role="img" aria-label="Google Chat" className={classes.logo}>
      <path fill="#00AC47" d="M108.8,269.7V107.2h-71C16.9,107.2,0,124.2,0,145.1V481c0,16.9,20.4,25.3,32.3,13.4l78.1-78.1h222.4c20.9,0,37.8-16.9,37.8-37.8v-71H146.7C125.8,307.5,108.8,290.6,108.8,269.7z" />
      <path fill="#5BB974" d="M441.6,0H146.7c-20.9,0-37.8,16.9-37.8,37.8v69.4h223.9c20.9,0,37.8,16.9,37.8,37.8v162.4h71c20.9,0,37.8-16.9,37.8-37.8V37.8C479.4,16.9,462.5,0,441.6,0z" />
      <path fill="#00832D" d="M332.8,107.2H108.8v162.4c0,20.9,16.9,37.8,37.8,37.8h223.9V145.1C370.6,124.2,353.7,107.2,332.8,107.2z" />
    </svg>
  );
}

function ZohoMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Zoho CRM" className={classes.logo}>
      <rect x="3" y="14" width="10" height="20" rx="2.5" fill="#E42527" transform="rotate(-8 8 24)" />
      <rect x="14" y="14" width="10" height="20" rx="2.5" fill="#089949" transform="rotate(6 19 24)" />
      <rect x="25" y="14" width="10" height="20" rx="2.5" fill="#226DB4" transform="rotate(-6 30 24)" />
      <rect x="36" y="14" width="9" height="20" rx="2.5" fill="#F9B21D" transform="rotate(8 40.5 24)" />
    </svg>
  );
}

function HubspotMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="HubSpot" className={classes.logo}>
      <g stroke="#FF7A59" strokeWidth="4" strokeLinecap="round" fill="none">
        <circle cx="28" cy="30" r="8" />
        <path d="M28 22V12M21.5 25 12.5 18.5M22.5 36 16.5 41.5" />
      </g>
      <g fill="#FF7A59">
        <circle cx="28" cy="9" r="4" />
        <circle cx="10" cy="16.5" r="3.5" />
        <circle cx="14.5" cy="43" r="3" />
      </g>
    </svg>
  );
}

function PipedriveMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Pipedrive" className={classes.logo}>
      <rect x="2" y="2" width="44" height="44" rx="11" fill="#017737" />
      <path d="M19 15v22" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="26" cy="22" r="7" stroke="#FFFFFF" strokeWidth="4.5" fill="none" />
    </svg>
  );
}

function FreshsalesMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Freshsales" className={classes.logo}>
      <rect x="2" y="2" width="44" height="44" rx="11" fill="#F26722" />
      <g fill="#FFFFFF">
        <rect x="13" y="26" width="6" height="10" rx="2" />
        <rect x="21" y="20" width="6" height="16" rx="2" />
        <rect x="29" y="13" width="6" height="23" rx="2" />
      </g>
    </svg>
  );
}

function WhatsAppMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="-2 -2 28 28" role="img" aria-label="WhatsApp" className={classes.logo}>
      <path
        fill="#25D366"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"
      />
    </svg>
  );
}

function TelegramMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Telegram" className={classes.logo}>
      <path fill="#26A5E4" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

function GoogleSheetsMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Google Sheets" className={classes.logo}>
      <path fill="#0F9D58" d="M14.5 0H4.75A1.75 1.75 0 0 0 3 1.75v20.5C3 23.22 3.78 24 4.75 24h14.5c.97 0 1.75-.78 1.75-1.75V6.5L14.5 0z" />
      <path fill="#87CEAC" d="M14.5 0v4.75c0 .97.78 1.75 1.75 1.75H21L14.5 0z" />
      <path fill="#fff" d="M7 10h10v8H7z" />
      <path fill="#0F9D58" d="M11.6 10h.8v8h-.8zM7 12.6h10v.8H7zM7 15.2h10v.8H7z" />
    </svg>
  );
}

export function GoogleCalendarMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Google Calendar" className={classes.logo}>
      <path fill="#fff" d="M37 11H11v26h26z" />
      <path fill="#EA4335" d="M37 48l11-11H37z" />
      <path fill="#FBBC04" d="M48 11H37v26h11z" />
      <path fill="#34A853" d="M37 37H11v11h26z" />
      <path fill="#188038" d="M0 37v7.33A3.67 3.67 0 0 0 3.67 48H11V37z" />
      <path fill="#1967D2" d="M48 11V3.67A3.67 3.67 0 0 0 44.330 0H37v11z" />
      <path fill="#4285F4" d="M37 0H3.67A3.67 3.67 0 0 0 0 3.67V37h11V11h26z" />
      <path fill="#4285F4" d="M17.03 31.87c-.97-.66-1.65-1.62-2.01-2.88l2.25-.93c.2.78.56 1.38 1.07 1.8.5.43 1.12.64 1.84.64.74 0 1.37-.22 1.9-.67.53-.45.79-1.02.79-1.71 0-.71-.28-1.29-.84-1.74-.56-.45-1.26-.67-2.1-.67h-1.3v-2.23h1.170c.72 0 1.33-.2 1.82-.59.5-.39.74-.92.74-1.6 0-.6-.22-1.08-.66-1.44-.44-.36-1-.54-1.67-.54-.66 0-1.18.18-1.57.53a3.1 3.1 0 0 0-.85 1.3l-2.22-.93c.29-.84.84-1.58 1.64-2.22.8-.64 1.82-.96 3.06-.96.92 0 1.75.18 2.48.53.73.36 1.31.85 1.72 1.47.42.63.62 1.33.62 2.11 0 .8-.19 1.47-.58 2.03-.38.55-.86.98-1.41 1.27v.13a4.3 4.3 0 0 1 1.81 1.41c.47.63.7 1.39.7 2.27 0 .88-.22 1.67-.67 2.36-.45.69-1.07 1.24-1.86 1.63-.79.4-1.68.6-2.67.6a5.52 5.52 0 0 1-3.17-1.01zM30.8 20.6l-2.47 1.79-1.24-1.88 4.43-3.2h1.7V32.4H30.8z" />
    </svg>
  );
}

function RazorpayMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="-1 -1 21 24" role="img" aria-label="Razorpay" className={classes.wordmark}>
      <polygon fill="currentColor" points="11.19,9.03 7.94,21.47 0,21.47 1.61,15.35 11.19,9.03" />
      <polygon fill="#3395FF" points="18.4,0 12.76,21.47 8.89,21.47 12.7,6.93 6.86,10.78 7.9,6.95 18.4,0" />
    </svg>
  );
}

function CashfreeMark({ size = 24 }: MarkProps) {
  return (
    <svg width={size} height={size} viewBox="-2 -2 70 70" role="img" aria-label="Cashfree" className={classes.logo}>
      <path fill="#04AB61" d="M25.3,0.4c-5.9,0-10.8,4.8-10.8,10.7l0,0h39.9c5.9,0,10.8-4.8,10.8-10.8l0,0L25.3,0.4L25.3,0.4z" />
      <path fill="#04AB61" d="M14.5,11.1c0-5.9,4.8-10.8,10.8-10.8l0,0v39.9c0,5.9-4.8,10.8-10.8,10.8l0,0V11.1z" />
      <path fill="#FBB016" d="M28.7,14.7v10.8h12.5c5.9,0,10.8-4.8,10.8-10.8l0,0H28.7z" />
      <path fill="#FBB016" d="M0,25.5c0-5.9,4.8-10.8,10.8-10.8l0,0v39.9C10.8,60.5,6,65.4,0,65.4l0,0C0,65.4,0,25.5,0,25.5z" />
    </svg>
  );
}

function PayuMark({ size = 24 }: MarkProps) {
  const height = Math.round(size * 0.7);
  return (
    <svg height={height} width={Math.round(height * 1.6)} viewBox="0 0 42 16" role="img" aria-label="PayU" className={classes.wordmark}>
      <text x="0" y="13" fill="currentColor" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="700">
        Pay
      </text>
      <text x="27" y="13" fill="#A2D045" fontFamily="system-ui, sans-serif" fontSize="14" fontWeight="700">
        U
      </text>
    </svg>
  );
}

function appMark(file: string, name: string) {
  return function AppMark({ size = 24 }: MarkProps) {
    return <img src={appLogoUrl(file)} width={size} height={size} alt={name} className={classes.appLogo} />;
  };
}

const MARKS: Record<string, (props: MarkProps) => ReactElement> = {
  "quantalog-compare": appMark("quantalog-compare.svg", "Quantalog Compare"),
  "quantalog-goals": appMark("quantalog-goals.svg", "Quantalog Goals"),
  "quantalog-notes": appMark("quantalog-notes.svg", "Quantalog Notes"),
  "quantalog-reviews": appMark("quantalog-reviews.svg", "Quantalog Reviews"),
  "quantalog-links": appMark("quantalog-links.svg", "Quantalog Links"),
  "quantalog-media": appMark("quantalog-media.svg", "Quantalog Media"),
  "quantalog-alerts": appMark("quantalog-alerts.svg", "Quantalog Alerts"),
  "quantalog-popups": appMark("quantalog-popups.svg", "Quantalog Popups"),
  "quantalog-public-dashboard": appMark("quantalog-public-dashboard.svg", "Quantalog Public Dashboard"),
  "quantalog-seo-reports": appMark("quantalog-seo-reports.svg", "Quantalog SEO Reports"),
  "quantalog-bio": appMark("quantalog-bio.svg", "Quantalog Link-in-bio"),
  "quantalog-funnels": appMark("quantalog-funnels.svg", "Quantalog Funnels"),
  "quantalog-invoicing": appMark("quantalog-invoicing.png", "Quantalog Invoicing"),
  "quantalog-tasks": appMark("quantalog-tasks.svg", "Quantalog Tasks"),
  "quantalog-insights": appMark("quantalog-insights.svg", "Quantalog Insights"),
  "quantalog-experiments": appMark("quantalog-experiments.svg", "Quantalog A/B Tests"),
  "quantalog-campaigns": appMark("quantalog-campaigns.svg", "Quantalog Campaigns"),
  "quantalog-growth-radar": appMark("quantalog-growth-radar.svg", "Quantalog Growth Radar"),
  brevo: BrevoMark,
  resend: ResendMark,
  smtp: SmtpMark,
  slack: SlackMark,
  discord: DiscordMark,
  teams: TeamsMark,
  "google-chat": GoogleChatMark,
  "zoho-crm": ZohoMark,
  hubspot: HubspotMark,
  pipedrive: PipedriveMark,
  freshsales: FreshsalesMark,
  whatsapp: WhatsAppMark,
  telegram: TelegramMark,
  "google-calendar": GoogleCalendarMark,
  "google-sheets": GoogleSheetsMark,
  "search-console": SearchConsoleMark,
  "google-analytics": GoogleAnalyticsMark,
  claude: appMark("claude.svg", "Claude"),
  chatgpt: appMark("openai-chatgpt.svg", "ChatGPT"),
  "claude-code": appMark("claude-code.svg", "Claude Code"),
  codex: appMark("codex.svg", "Codex"),
  gemini: appMark("gemini.svg", "Gemini CLI"),
  cursor: appMark("cursor.svg", "Cursor"),
  vscode: appMark("vscode.svg", "VS Code"),
  windsurf: appMark("windsurf.svg", "Windsurf"),
  razorpay: RazorpayMark,
  cashfree: CashfreeMark,
  payu: PayuMark,
};

export const CARD_MARK_SIZE = 36;

export function BrandMark({ id, size = 24 }: { id: string; size?: number }) {
  const Mark = MARKS[id];
  if (Mark) return <Mark size={size} />;
  return <Webhook size={size} className={classes.webhook} aria-hidden />;
}
