import React from "react";
import { useNavigate } from "react-router-dom";

function TemplatesPage() {
  const navigate = useNavigate();

  const templates = [
    {
      id: 1,
      src: "/img/temp1-thumbnail.png",
      preview: "Template-1",
      demoUrl: "/templates/Template-1/index.html",
      title: "Sidebar Resume",
      description: "Clean, professional layout with a left menu for quick navigation.",
      colorThemes: ["#2867B2", "#00B3C6", "#FF6B6B"],
      images: ["/img/temp1-thumbnail.png"],
    },
    {
      id: 2,
      src: "/img/temp2-thumbnail.png",
      preview: "Template-2",
      demoUrl: "/templates/Template-2/index.html",
      title: "Bold Portfolio",
      description: "Striking design with a modern color scheme for standout profiles.",
      colorThemes: ["#f66d6d", "#22223c", "#00ABF0"],
      images: ["/img/temp2-thumbnail.png"],
    },
    {
      id: 3,
      src: "/img/temp3-thumbnail.png",
      preview: "Template-3",
      demoUrl: "/templates/Template-3/index.html",
      title: "Minimal Profile",
      description: "Sleek, simple design with a transparent sidebar and large hero section.",
      colorThemes: ["#22223c", "#c3c6ce", "#f2f2f2"],
      images: ["/img/temp3-thumbnail.png"],
    },
    {
      id: 4,
      src: "/img/temp4-thumbnail.png",
      preview: "Template-4",
      demoUrl: "/templates/Template-4/index.html",
      title: "iPortfolio",
      description: "Stylish dark theme with a left-aligned profile panel and smooth navigation.",
      colorThemes: ["#212121", "#59c2ff", "#ff8360"],
      images: ["/img/temp4-thumbnail.png"],
    },
    {
      id: 5,
      src: "/img/temp5-thumbnail.png",
      preview: "Template-5",
      demoUrl: "/templates/Template-5/index.html",
      title: "Clyde Resume",
      description: "Bold, modern layout with strong typography for design and development.",
      colorThemes: ["#a95cfd", "#fec260", "#110e17"],
      images: ["/img/temp5-thumbnail.png"],
    },
    {
      id: 6,
      src: "/img/temp6-thumbnail.png",
      preview: "Template-6",
      demoUrl: "/templates/Template-6/index.html",
      title: "Aurora CV",
      description: "Gradient style with balanced sections for skills, projects, and experience.",
      colorThemes: ["#f1b963", "#1769aa", "#37eba9"],
      images: ["/img/temp6-thumbnail.png"],
    },
  ];

  const handleSelect = (template) => {
  console.log("Navigating with:", template.demoUrl);
  navigate("/template-detail", {
    state: {
      template, 
    },
  });
};




  return (
    <section className="templates-page">
      <h1>Pick a Template to Start Designing Your Portfolio</h1>
      <div className="templates-grid">
        {templates.map((t) => (
          <div className="template-card" key={t.id}>
            <div className="template-img-wrapper">
              <img src={t.src} alt={t.title} />
              <div className="template-hover">
                <button
                  className="btn-select"
                  onClick={() => handleSelect(t)}
                >
                  Select
                </button>

                <a
                  href={t.demoUrl}
                  className="btn-preview"
                  target="_blank"
                  rel="noreferrer"
                >
                  View
                </a>
              </div>
            </div>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TemplatesPage;
