import { Button } from '@mantine/core';
import LoadingButton from '@mui/lab/LoadingButton';
import { Box, TextField } from '@mui/material';
import { useMemo, useState } from 'react';

import { Video } from '../../models/Video';
import { useLazyGetNewContactSheetForVideoQuery, useUpdateVideoMutation } from '../../redux';
import getBase64Url from './getBase64Url';

interface PropType {
  id: number;
  video?: Video;
}

const ContactSheetForm = (props: PropType) => {
  const { id } = props;
  const [nRows, setNRows] = useState(3);
  const [nCols, setNCols] = useState(4);
  const [createCs, status] = useLazyGetNewContactSheetForVideoQuery();
  const [updateVideo, updateStatus] = useUpdateVideoMutation();
  const [cs, setCs] = useState<string | null>(null);
  const handleClick = () => {
    createCs({ videoId: id, nRows, nCols })
      .unwrap()
      .then((newContactSheet) => {
        setCs(newContactSheet);
      });
  };

  const handleApply = () => {
    if (cs && props.video) {
      const newVideo = { ...props.video, contactSheet: { image: cs, videoId: id } };
      updateVideo(newVideo);
    }
  };

  const backgroundUrl = useMemo(() => {
    return cs ? `url('${getBase64Url(cs)}')` : undefined;
  }, [cs]);

  return (
    <form style={{ display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          flexGrow: 1,
          backgroundImage: backgroundUrl,
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'contain',
          backgroundPosition: 'center'
        }}></Box>
      <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TextField
          label="Number of rows"
          value={nRows}
          onChange={(e) => setNRows(+e.target?.value)}
          type="number"
          margin="dense"
          variant="outlined"
          size="small"
          disabled={status.isLoading || status.isFetching}></TextField>
        <TextField
          label="Number of columns"
          value={nCols}
          onChange={(e) => setNCols(+e.target?.value)}
          type="number"
          margin="dense"
          variant="outlined"
          size="small"
          disabled={status.isLoading || status.isFetching}></TextField>
      </Box>
      <LoadingButton onClick={handleClick} variant="outlined" disabled={status.isLoading || status.isFetching} loading={status.isLoading || status.isFetching}>
        Generate
      </LoadingButton>
      <Button onClick={handleApply} disabled={!cs || updateStatus.isLoading}>
        Apply
      </Button>
    </form>
  );
};

export default ContactSheetForm;
