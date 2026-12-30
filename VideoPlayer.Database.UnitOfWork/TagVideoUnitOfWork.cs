using LeDragon.Log.Standard;
using VideoPlayer.Database.Repository.Contracts;
using VideoPlayer.Entities;

namespace VideoPlayer.Database.UnitOfWork
{
  public class TagVideoUnitOfWork : ITagVideoUnitOfWork
  {
    private readonly IVideoRepository _videoRepository;
    private readonly ITagsRepository _tagRepository;
    private readonly ITagVideoRepository _tagVideoRepository;
    private readonly IContactSheetsRepository _contactSheetsRepository;

    private readonly ILogger _logger;

    public TagVideoUnitOfWork(IVideoRepository videoRepository, ITagsRepository tagRepository, ITagVideoRepository tagVideoRepository,
    IContactSheetsRepository contactSheetsRepository)
    {
      this._videoRepository = videoRepository;
      this._tagRepository = tagRepository;
      this._tagVideoRepository = tagVideoRepository;
      this._contactSheetsRepository = contactSheetsRepository;

      this._logger = this.Logger();
    }

    public async Task<Video> UpdateVideo(Video video)
    {
      try
      {
        if (video.Tags == null)
        {
          video.Tags = new List<Tag>();
        }
        var newTags = video.Tags.Where(t => t.Id == 0).ToList();
        if (newTags.Any())
        {
          newTags = this._tagRepository.Add(newTags);
          video.Tags = video.Tags.Where(t => t.Id != 0).Concat(newTags).ToList();
        }
        var existing = (await this._tagVideoRepository.GetAsync()).Where(tv => tv.VideoId == video.Id);
        var toRemove = existing.Where(tv => !video.Tags.Any(t => t.Id == tv.TagId));
        video.TagVideos = existing.Except(toRemove).ToList();

        if (video.ContactSheet != null && video.ContactSheet.Id == 0)
        {

          var cs = await this._contactSheetsRepository.GetForVideo(video.Id);
          if (cs == null)
          {
            cs = await this._contactSheetsRepository.Add(video.ContactSheet);
          }
          else
          {
            cs.Image = video.ContactSheet.Image;
            cs = await this._contactSheetsRepository.Update(cs);
          }
          video.ContactSheet = cs;
          cs.Video = video;
        }

        var result = this._videoRepository.Update(video);
        if (toRemove.Any())
        {
          await this._tagVideoRepository.RemoveAsync(toRemove);
        }
        result.TagVideos.Clear();
        result.Tags.Clear();
        result.ContactSheet = null;
        return result;
      }
      catch (Exception e)
      {
        this._logger.Error(e);
        throw;
      }
    }
  }
}