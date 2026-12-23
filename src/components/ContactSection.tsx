import React, { useState } from "react";
import { Phone, CheckCircle2, Loader2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trackPhoneCall, trackWhatsApp, trackFormSubmit } from "@/lib/analytics";

const PHONE_NUMBER = "8307744774";
const PHONE_DISPLAY = "83077 44774";
const WHATSAPP_URL = "https://wa.me/918307744774";

// Replace with your Formspree, Web3Forms, Google Sheets Apps Script, or NeoDove webhook URL
const FORM_ENDPOINT = "YOUR_FORM_ENDPOINT_HERE";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  city: z.string().min(2, "City is required"),
  message: z.string().optional(),
});

export function ContactSection() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "",
      message: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          source: "IndiaICU Website Callback Form",
          name: values.name,
          phone: values.phone,
          city: values.city,
          message: values.message || "",
        }),
      });

      if (!response.ok) {
        throw new Error("Submission failed");
      }

      // Form submits don't need the event wrapper since they are JS-controlled
      trackFormSubmit();
      setIsSubmitted(true);
      form.reset();
    } catch {
      setSubmitError(
        `Could not submit your request. Please call ${PHONE_DISPLAY} directly.`
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="contact" className="py-24 bg-[#050b14] relative">
      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-16">
          {/* Direct Contact */}
          <div className="space-y-10">
            <div>
              <h2 className="font-heading text-4xl font-bold tracking-tight text-white mb-4">
                Emergency? <br /> Call Now
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Our dispatch center is online 24/7. Don't wait.
              </p>

              <a
                href={`tel:+91${PHONE_NUMBER}`}
                onClick={(e: React.MouseEvent<HTMLAnchorElement>) =>
                  trackPhoneCall(e, `tel:+91${PHONE_NUMBER}`, "contact-section")
                }
                className="group flex flex-col p-6 rounded-xl bg-white/5 border border-primary/20 hover:border-primary/50 transition-colors mb-6"
                data-testid="contact-call-card"
              >
                <span className="text-sm font-semibold text-primary mb-2 flex items-center gap-2 uppercase tracking-wider">
                  <Phone className="h-4 w-4" /> Direct Line
                </span>
                <span className="text-3xl md:text-4xl font-black text-white group-hover:text-primary transition-colors">
                  {PHONE_DISPLAY}
                </span>
              </a>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                onClick={(e: React.MouseEvent<HTMLAnchorElement>) =>
                  trackWhatsApp(e, WHATSAPP_URL, "contact-section")
                }
                className="group flex flex-col p-6 rounded-xl bg-white/5 border border-[#25D366]/20 hover:border-[#25D366]/50 transition-colors"
                data-testid="contact-whatsapp-card"
              >
                <span className="text-sm font-semibold text-[#25D366] mb-2 flex items-center gap-2 uppercase tracking-wider">
                  <FaWhatsapp className="h-4 w-4" /> WhatsApp Support
                </span>
                <span className="text-2xl font-bold text-white group-hover:text-[#25D366] transition-colors">
                  WhatsApp: 83077 44774
                </span>
              </a>
            </div>

            <div className="pt-8 border-t border-white/15">
              <p className="text-gray-400 font-medium">
                IndiaICU — Pan India Emergency Ambulance Network
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white/5 p-8 rounded-xl border border-white/10">
            <h3 className="text-2xl font-bold text-white mb-6">
              Request Callback / Book Non-Emergency
            </h3>

            {isSubmitted ? (
              <div
                className="flex flex-col items-center justify-center text-center py-10 space-y-4"
                data-testid="contact-submit-success"
              >
                <CheckCircle2 className="h-12 w-12 text-[#25D366]" />
                <h4 className="text-xl font-bold text-white">
                  Request Received
                </h4>
                <p className="text-muted-foreground max-w-sm">
                  Our dispatch team will call you back shortly. For immediate
                  emergencies, call{" "}
                  <a
                    href={`tel:+91${PHONE_NUMBER}`}
                    className="text-primary font-semibold underline"
                  >
                    {PHONE_DISPLAY}
                  </a>
                  .
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-2"
                >
                  Submit Another Request
                </Button>
              </div>
            ) : (
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              placeholder="Full Name"
                              className="bg-background border-border"
                              {...field}
                              data-testid="input-contact-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              placeholder="Phone Number"
                              type="tel"
                              className="bg-background border-border"
                              {...field}
                              data-testid="input-contact-phone"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input
                            placeholder="City"
                            className="bg-background border-border"
                            {...field}
                            data-testid="input-contact-city"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea
                            placeholder="Condition / Requirements (Optional)"
                            className="bg-background border-border resize-none h-24"
                            {...field}
                            data-testid="input-contact-message"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {submitError && (
                    <p
                      className="text-sm text-red-400"
                      data-testid="contact-submit-error"
                    >
                      {submitError}
                    </p>
                  )}

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 text-lg font-bold bg-primary hover:bg-primary/90 text-white"
                    data-testid="button-contact-submit"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Request Callback"
                    )}
                  </Button>
                </form>
              </Form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
