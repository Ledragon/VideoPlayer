import { createEntityAdapter, createSelector, EntityState } from '@reduxjs/toolkit';

import { FfprobeVideoInfo } from '../models/FFProbeVideoInfo/FFProbeVideoInfo';
import { Video } from '../models/Video';
import api from './api';
import { RootState } from './configureStore';

const entityAdapter = createEntityAdapter<Video>({
  sortComparer: (a, b) => (a.title < b.title ? -1 : 1)
});

const initialState = entityAdapter.getInitialState();

const videoApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getVideos: builder.query<EntityState<Video>, void>({
      query: () => 'videos',
      transformResponse: (response: Video[]) => {
        return entityAdapter.setAll(initialState, response);
      },
      providesTags: (result) => {
        return ['Videos'];
      }
    }),
    updateVideo: builder.mutation<Video, Video>({
      query: (video) => ({
        url: 'videos',
        method: 'PUT',
        body: video
      }),
      invalidatesTags: (result) => {
        console.log(result);
        return ['Videos', 'TagVideos', 'ContactSheets'];
      }
    }),
    autoCompleteLibrary: builder.mutation<string, void>({
      query: () => ({
        url: 'videos/autoComplete',
        method: 'PUT'
      }),
      invalidatesTags: ['Videos', 'ContactSheets', 'Thumbnails']
    }),
    getNewContactSheetForVideo: builder.query<string, { videoId: number; nRows: number; nCols: number }>({
      query: (params) => ({
        url: 'videos/newContactSheet',
        params: { ...params, nColumns: params.nCols },
        timeout: 60000,
        responseHandler: (response) => response.text()
      })
    }),
    createContactSheet: builder.mutation<void, { videoId: number; nRows: number; nCols: number }>({
      query: (params) => ({
        url: 'videos/contactSheet',
        method: 'PUT',
        body: params,
        timeout: 60000
      }),
      invalidatesTags: (a, b, c, d) => ['Videos', { type: 'ContactSheets', id: c.videoId }]
    }),
    metadata: builder.query<FfprobeVideoInfo, number>({
      query: (id) => ({
        url: 'videos/metadata',
        method: 'GET',
        params: { id }
      })
    })
  })
});

const selector = videoApi.endpoints.getVideos.select();
const videoSelectors = createSelector(selector, (videos) => videos.data);
export const {
  selectAll: getVideoList,
  selectById: getVideo,
  selectEntities: getVideoDictionary
} = entityAdapter.getSelectors<RootState>((state) => videoSelectors(state) ?? initialState);

export const {
  useGetVideosQuery,
  useLazyGetNewContactSheetForVideoQuery,
  useUpdateVideoMutation,
  useCreateContactSheetMutation,
  useAutoCompleteLibraryMutation,
  useMetadataQuery
} = videoApi;
