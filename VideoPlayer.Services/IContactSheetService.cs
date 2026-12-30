using System;
using System.Threading.Tasks;
using VideoPlayer.Entities;

namespace VideoPlayer.Services
{
    public interface IContactSheetService
    {
        String NewContactSheet(Int32 videoId, Int32 nRows, Int32 nColumns);
        Task<ContactSheet> CreateContactSheet(System.Int32 videoId, System.Int32 nRows, System.Int32 nColumns);
    }
}