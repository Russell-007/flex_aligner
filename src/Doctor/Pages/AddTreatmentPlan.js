import React, { useState } from "react";
import { Container, Row, Col, Card, Form, Button, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const createPhotoPreviews = (files) =>
  Array.from(files).map((file) => ({
    file,
    preview: URL.createObjectURL(file),
  }));

const newPlanTemplate = () => ({
  id: null,
  extraoral_photos: [],
  intraoral_photos: [],
  radiographs: [],
  videos: [],
  status: "pending",
  createdAt: new Date().toISOString(),
});

function AddTreatmentPlan() {
  const navigate = useNavigate();
  const [currentPlan, setCurrentPlan] = useState(newPlanTemplate());
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // ===== PHOTO HANDLERS =====
  const handlePhotoChange = (type, e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPhotos = createPhotoPreviews(files);

    setCurrentPlan((prev) => ({
      ...prev,
      [type]: [...prev[type], ...newPhotos],
    }));

    e.target.value = null;
  };

  const removePhoto = (type, index) => {
    setCurrentPlan((prev) => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index),
    }));
  };

  // ===== VIDEO =====
  const handleVideoChange = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newVideos = createPhotoPreviews(files);

    setCurrentPlan((prev) => ({
      ...prev,
      videos: [...prev.videos, ...newVideos],
    }));

    e.target.value = null;
  };

  const removeVideo = (index) => {
    setCurrentPlan((prev) => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== index),
    }));
  };

  // ===== RESET =====
  const resetCurrentPlan = () => {
    setCurrentPlan(newPlanTemplate());
    setEditingId(null);
  };

  // ===== SAVE =====
  const savePlan = () => {
    if (
      currentPlan.extraoral_photos.length === 0 &&
      currentPlan.intraoral_photos.length === 0 &&
      currentPlan.radiographs.length === 0
    ) {
      alert("Please add at least one photo.");
      return;
    }

    if (editingId !== null) {
      setTreatmentPlans((prev) =>
        prev.map((plan) =>
          plan.id === editingId
            ? {
                ...plan,
                ...currentPlan,
                status: plan.status,
              }
            : plan
        )
      );
      setEditingId(null);
    } else {
      const nextId = treatmentPlans.length + 1;
      setTreatmentPlans((prev) => [
        ...prev,
        {
          ...currentPlan,
          id: nextId,
        },
      ]);
    }

    setCurrentPlan(newPlanTemplate());
  };

  // ===== EDIT =====
  const editPlan = (plan) => {
    setCurrentPlan(plan);
    setEditingId(plan.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ===== STATUS =====
  const setPlanStatus = (planId, status) => {
    setTreatmentPlans((prev) =>
      prev.map((plan) => {
        if (status === "accepted") {
          return plan.id === planId
            ? { ...plan, status: "accepted" }
            : { ...plan, status: "rejected" };
        }
        if (plan.id === planId) {
          return { ...plan, status };
        }
        return plan;
      })
    );
  };

  const renderStatusBadge = (status) => {
    if (status === "accepted") return <Badge bg="success">Accepted</Badge>;
    if (status === "rejected") return <Badge bg="danger">Rejected</Badge>;
    return <Badge bg="secondary">Pending</Badge>;
  };

  // ===== REUSABLE PHOTO SECTION =====
  const PhotoSection = ({ title, type, photos }) => (
    <Card className="p-3 h-100">
      <h5>{title}</h5>

      <input
        type="file"
        accept="image/*"
        multiple
        id={type}
        style={{ display: "none" }}
        onChange={(e) => handlePhotoChange(type, e)}
      />

      <div className="d-flex flex-wrap gap-2">
        {photos.map((photo, index) => (
          <div
            key={index}
            style={{
              width: 200,
              height: 200,
              borderRadius: 8,
              overflow: "hidden",
              position: "relative",
              border: "1px solid #ddd",
            }}
          >
            <img
              src={photo.preview}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />

            <button
              onClick={() => removePhoto(type, index)}
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                border: "none",
                background: "rgba(0,0,0,0.6)",
                color: "#fff",
                borderRadius: "50%",
                width: 22,
                height: 22,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>
        ))}

        <label
          htmlFor={type}
          style={{
            width: 200,
            height: 200,
            borderRadius: 8,
            border: "2px dashed #ccc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: 28,
            color: "#999",
          }}
        >
          +
        </label>
      </div>
    </Card>
  );

  return (
    <Container className="py-4">
      <Card className="p-4 shadow-sm">
        <h3>Add Treatment Plan</h3>

        {/* PHOTO SECTIONS */}
        <div className="p-2"/>
            <PhotoSection
              title="Extraoral Photos"
              type="extraoral_photos"
              photos={currentPlan.extraoral_photos}
            />
            <div className="p-2"/>
            <PhotoSection
              title="Intraoral Photos"
              type="intraoral_photos"
              photos={currentPlan.intraoral_photos}
            />
            <div className="p-2"/>
            <PhotoSection
              title="Radiographs"
              type="radiographs"
              photos={currentPlan.radiographs}
            />


        {/* VIDEOS */}
        <Row className="mt-3">
          <Col>
            <Card className="p-3">
              <h5>Videos</h5>
              <Form.Control type="file" accept="video/*" multiple onChange={handleVideoChange} />

              <div className="d-flex flex-wrap gap-2 mt-2">
                {currentPlan.videos.map((video, index) => (
                  <div key={index} style={{ position: "relative" }}>
                    <video width="160" height="90" controls src={video.preview} />
                    <Button
                      size="sm"
                      variant="danger"
                      className="position-absolute top-0 end-0"
                      onClick={() => removeVideo(index)}
                    >
                      X
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </Col>
        </Row>

        {/* BUTTONS */}
        <div className="mt-3">
          <Button onClick={savePlan}>
            {editingId ? "Update Plan" : "Save Plan"}
          </Button>
          <Button variant="secondary" className="ms-2" onClick={resetCurrentPlan}>
            Reset
          </Button>
        </div>
      </Card>

      {/* SAVED PLANS */}
      <Row className="mt-4">
        {treatmentPlans.map((plan) => (
            <Card className="p-3" key={plan.id}>
              <h5>Treatment Plan {plan.id}</h5>
              <div className="p-2"/>    
              {renderStatusBadge(plan.status)}
              <div className="p-2"/>
              <p><strong><h5>Extraoral Photos</h5></strong></p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
                {plan.extraoral_photos.map((p, i) => (
                <img key={i} src={p.preview} width={200} height={200}
                style={{ objectFit: "cover", borderRadius: "6px" }} />
              ))}
              </div>
              
            <div className="p-2"/>
            <p><strong><h5>Intraoral Photos</h5></strong></p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
            {plan.intraoral_photos.map((p, i) => (
                <img
                key={i}
                src={p.preview}
                width={200}
                height={200}
                style={{ objectFit: "cover", borderRadius: "6px" }}
                />
            ))}
            </div>
            <div className="p-2"/>

              <p><strong><h5>Radiographs</h5></strong></p>
              {plan.radiographs.map((p, i) => (
                <img key={i} src={p.preview} width={200} height={200}
                style={{ objectFit: "cover", borderRadius: "6px"}}/>
              ))}
              <div className="p-2"/>

              <p><strong><h5>Videos</h5></strong></p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {plan.videos.map((v, i) => (
                    <video
                    key={i}
                    src={v.preview}
                    width={300}
                    height={200}
                    controls
                    style={{
                        objectFit: "cover",
                        borderRadius: "8px",
                        background: "#000"
                    }}
                    />
                ))}
                </div>
                <div className="p-2"/>

              <div className="mt-2">
                <Button size="lg" style={{ objectFit: "cover", borderRadius: "6px"}} onClick={() => editPlan(plan)}>Edit</Button>
                <Button size="lg" style={{ objectFit: "cover", borderRadius: "6px"}} className="ms-2" onClick={() => setPlanStatus(plan.id, "accepted")}>Accept</Button>
                <Button size="lg" style={{ objectFit: "cover", borderRadius: "6px"}} className="ms-2" onClick={() => setPlanStatus(plan.id, "rejected")}>Reject</Button>
              </div>
            </Card>
        ))}
      </Row>

      <Button className="mt-3" onClick={() => navigate(-1)}>
        Back
      </Button>
    </Container>
  );
}

export default AddTreatmentPlan;    