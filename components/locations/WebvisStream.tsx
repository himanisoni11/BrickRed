export const WebvisStream = ({
  url,
  status,
}: {
  url: string;
  status: boolean;
}) => {
  // Don't render anything if url is not provided (extra safety)
  if (!url) {
    return (
      <div style={{ background: '#000', minHeight: 450, position: 'relative' }}>
        <div className="flex items-center justify-center h-full text-gray-500">
          Stream configuration unavailable
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#000', minHeight: 450, position: 'relative' }}>
      {status ? (
        <img
          src={url}
          alt={'FRAMES'}
          style={{
            backgroundColor: 'black',
            maxHeight: '100%',
            objectFit: 'contain',
            width: '100%',
          }}
        />
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500">
          Stream not available
        </div>
      )}
    </div>
  );
};
