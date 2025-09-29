export const TEMPLATE_1 = {
  id: "template-1",
  title: "Resume Template",
  sections: {
    hero: {
      label: "Hero",
      elements: [
        { type: "image", id: "hero-img", src: "/templates/Template-1/img/profile.jpg", label: "Profile Image" },
        { type: "heading", id: "hero-heading", text: "Welcome to My Resume" },
        { type: "paragraph", id: "hero-desc", text: "I am a developer..." }
      ]
    },
    experience: {
      label: "Experience",
      elements: [
        { type: "paragraph", id: "exp-1", text: "Worked at XYZ company..." }
      ]
    }
  }
};
