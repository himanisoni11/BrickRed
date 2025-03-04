export const WebvisStream = ({ url, status }: { url: string; status: boolean }) => {
    return (
      <div style={{ background: "#000", minHeight: 450, position: "relative" }}>
        {status ? (
          <img
            src={url}
            alt={"FRAMES"}
            style={{
              backgroundColor: "black",
              maxHeight: "100%",
              objectFit: "contain",
              width: "100%",
            }}
          />
        ) : (
          <div />
        )}
      </div>
    );
  };