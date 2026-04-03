import { Heart, Pill } from "lucide-react";

function FooterLink({ children }: { children: string }) {
  return (
    <span className="cursor-pointer hover:text-white transition-colors">
      {children}
    </span>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="bg-[#163E6C] text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <Pill className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg">MedHub</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              Your trusted source for comprehensive medicine information, dosage
              guides, and healthcare knowledge.
            </p>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold mb-3 text-white/90">Resources</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li>
                <FooterLink>Medicine Database</FooterLink>
              </li>
              <li>
                <FooterLink>Drug Interactions</FooterLink>
              </li>
              <li>
                <FooterLink>Dosage Calculator</FooterLink>
              </li>
              <li>
                <FooterLink>Generic Medicines</FooterLink>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-3 text-white/90">Company</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li>
                <FooterLink>About Us</FooterLink>
              </li>
              <li>
                <FooterLink>Health Articles</FooterLink>
              </li>
              <li>
                <FooterLink>Contact Us</FooterLink>
              </li>
              <li>
                <FooterLink>Careers</FooterLink>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-3 text-white/90">Legal</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li>
                <FooterLink>Privacy Policy</FooterLink>
              </li>
              <li>
                <FooterLink>Terms of Service</FooterLink>
              </li>
              <li>
                <FooterLink>Disclaimer</FooterLink>
              </li>
              <li>
                <FooterLink>Cookie Policy</FooterLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-white/50 text-sm">
            &copy; {year} MedHub. All rights reserved.
          </p>
          <p className="text-white/50 text-sm flex items-center gap-1">
            Built with{" "}
            <Heart className="w-3.5 h-3.5 text-red-400 fill-red-400" /> using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white underline underline-offset-2 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
